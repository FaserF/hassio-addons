#!/usr/bin/env perl
use strict;
use warnings;
use File::Find;

my $file = shift or die "Usage: $0 <file>\n";

if (!-f $file) {
    die "Error: File $file not found!\n";
}

# 1. Patch the DBInfoscreen.pm logic
open my $fh, '<', $file or die "Can't open $file for reading: $!\n";
my $content = do { local $/; <$fh> };
close $fh;

my $hook_code = <<'EOF';

	# --- Ingress Patch Start (v15: Dynamic Ingress Engine + Tx/Cache/Hypnotoad Guard) ---
	# Guard Mojo::Promise::DESTROY against unhandled destroyed-transaction rejections
	# when clients disconnect mid-request, and guard controller response methods.
	{
		no warnings 'redefine';
		no strict 'refs';
		if (my $orig_destroy = Mojo::Promise->can('DESTROY')) {
			*Mojo::Promise::DESTROY = sub {
				my ($self) = @_;
				if (!$self->{handled} && ($self->{status} // '') eq 'reject' && $self->{results}) {
					my $err = "@{$self->{results}}";
					return if $err =~ /Transaction already destroyed/;
				}
				return $self->$orig_destroy();
			};
		}
		# Tolerate transient Cache::File "missing index entry" warnings under multi-worker purge
		my $orig_warn = $SIG{__WARN__};
		$SIG{__WARN__} = sub {
			my $msg = shift;
			if (defined $msg && $msg =~ /missing index entry for /) {
				$self->log->debug("Ignoring transient Cache::File warning: $msg");
				return;
			}
			return $orig_warn->($msg) if ref $orig_warn eq 'CODE';
			warn $msg;
		};
		for my $method (qw(render redirect_to respond_to rendered finish)) {
			my $orig = Mojolicious::Controller->can($method) or next;
			*{"Mojolicious::Controller::$method"} = sub {
				my $c = shift;
				return $c unless $c->tx;
				return $c->$orig(@_);
			};
		}
		if (my $orig_rts = Mojolicious::Controller->can('render_to_string')) {
			*{"Mojolicious::Controller::render_to_string"} = sub {
				my $c = shift;
				return '' unless $c->tx;
				return $c->$orig_rts(@_);
			};
		}
		for my $reply_method (qw(exception not_found)) {
			my $helper = $self->renderer->helpers->{"reply.$reply_method"};
			if ($helper) {
				$self->helper("reply.$reply_method" => sub {
					my $c = shift;
					return $c unless $c->tx;
					return $c->$helper(@_);
				});
			}
		}
	}

	# Bound Hypnotoad server timeouts and reverse-proxy handling
	$self->config->{hypnotoad} = {
		%{$self->config->{hypnotoad} || {}},
		heartbeat_timeout  => $ENV{DBFAKEDISPLAY_HEARTBEAT_TIMEOUT} // 120,
		inactivity_timeout => 30,
		keep_alive_timeout => 15,
		graceful_timeout   => 35,
		proxy              => 1,
	};

	# Configure persistent Mojolicious session secret to avoid default passphrase warning
	if (defined $ENV{DBF_MOJO_SECRET} && length $ENV{DBF_MOJO_SECRET}) {
		$self->secrets([$ENV{DBF_MOJO_SECRET}]);
	}

	# Bound default UserAgent timeouts to avoid stalled upstream connections
	$self->ua->connect_timeout(5);
	$self->ua->inactivity_timeout(15);
	$self->ua->request_timeout(20);

	# Wrap url_for to ensure paths generated have leading slashes when under Ingress
	my $orig_url_for = \&Mojolicious::Controller::url_for;
	{
		no warnings 'redefine';
		*Mojolicious::Controller::url_for = sub {
			my $c = shift;
			return Mojo::URL->new unless $c->tx;
			my $url = $c->$orig_url_for(@_);
			if (ref $url && $url->isa('Mojo::URL')) {
				if (!$url->is_abs && defined $url->path && !$url->path->leading_slash) {
					$url->path->leading_slash(1);
				}
			}
			return $url;
		};
	}

	$self->hook(before_dispatch => sub {
		my ($c) = @_;
		return unless $c->tx;
		
		my $prefix = $c->req->headers->header("X-Ingress-Path");
		my $fproto = $c->req->headers->header("X-Forwarded-Proto") // 'http';
		my $fhost  = $c->req->headers->header("X-Forwarded-Host")  // $c->req->headers->header("Host");

		# Host and port detection
		if ($fhost) {
			if ($fhost =~ /^([^:]+):(\d+)$/) {
				$c->req->url->base->host($1);
				$c->req->url->base->port($2);
			} else {
				$c->req->url->base->host($fhost);
				$c->req->url->base->port(undef);
			}
		}

		# Protocol detection
		if ($fproto && $fproto eq 'https') {
			$c->req->url->base->scheme("https");
		} else {
			$c->req->url->base->scheme("http");
		}

		# Ingress Path Support & Path Normalization
		if ($prefix) {
			$prefix =~ s{/+$}{};
			$c->req->url->base->path->parse("$prefix/");
			my $req_path = $c->req->url->path->to_string;
			if ($req_path =~ s{^\Q$prefix\E(?=/|$)}{}) {
				$req_path = '/' if $req_path eq '';
				$c->req->url->path->parse($req_path);
			}
		}
	});

	$self->hook(after_dispatch => sub {
		my ($c) = @_;
		return unless $c->tx;
		
		# Rewrite redirect Location header under Ingress
		my $prefix = $c->req->headers->header("X-Ingress-Path");
		if ($prefix) {
			$prefix =~ s{/+$}{};
			if (my $loc = $c->res->headers->location) {
				if ($loc =~ m{^/} && $loc !~ m{^\Q$prefix\E(/|$)}) {
					$c->res->headers->location("$prefix$loc");
				}
			}
		}

		# Permissive CSP for Ingress embedded iframes
		$c->res->headers->remove("Content-Security-Policy");
		$c->res->headers->remove("X-Content-Security-Policy");
		$c->res->headers->header("Content-Security-Policy" => 
			"connect-src *; " .
			"script-src 'self' 'unsafe-inline' 'unsafe-eval'; " .
			"img-src * data:; " .
			"style-src 'self' 'unsafe-inline'"
		);
		$c->res->headers->header("X-Frame-Options" => "ALLOWALL");
	});
	# --- Ingress Patch End ---
EOF

# Reset file to original state if it was already patched
$content =~ s/\n\s*# --- Ingress Patch Start.*?# --- Ingress Patch End ---\n//gs;

if ($content !~ /Ingress Patch Start/) {
    # Bound Cache::File sizes so iris_cache / irisrt_cache cannot grow unbounded
    $content =~ s/(cache_iris_main => sub \{.*?lock_level\s*=>\s*Cache::File::LOCK_LOCAL\(\),)/$1\n\t\t\t\tsize_limit      => 256 * 1024 * 1024,/s;
    $content =~ s/(cache_iris_rt => sub \{.*?cache_root\s*=>\s*)(?:[^,\n]+)/$1'\/tmp\/irisrt_cache'/s;
    $content =~ s/(cache_iris_rt => sub \{.*?lock_level\s*=>\s*Cache::File::LOCK_LOCAL\(\),)/$1\n\t\t\t\tsize_limit      => 32 * 1024 * 1024,/s;

    # Guard direct $self->res / $c->res accesses in error handlers against destroyed tx
    $content =~ s/(error\s*=>\s*sub\s*\{\s*my\s*\(\$c[^)]*\)\s*=\s*\@_;)/$1 return unless \$c->tx;/gs;

    # Match the sub startup declaration specifically
    if ($content =~ s/(sub startup \{\r?\n\s*my \(\$self\) = \@_;)/$1$hook_code/s) {
        open my $wh, '>', $file or die "Can't open $file for writing: $!\n";
        print $wh $content;
        close $wh;
        print "Successfully applied Ingress Patch v14 to $file.\n";
    } else {
        die "Error: Startup method signature not found in $file.\n";
    }
}

# 1b. Fix blocking ->wait inside async Stationboard::get_results_p
my $sb_file = $file;
$sb_file =~ s{DBInfoscreen\.pm$}{DBInfoscreen/Controller/Stationboard.pm};
if (-f $sb_file) {
    open my $sfh, '<', $sb_file or die "Can't open $sb_file: $!\n";
    my $sb_content = do { local $/; <$sfh> };
    close $sfh;
    if ($sb_content =~ s/(\)\->catch\(\s*sub\s*\{.*?\}\s*\))->wait;/$1;/s) {
        open my $swh, '>', $sb_file or die "Can't write $sb_file: $!\n";
        print $swh $sb_content;
        close $swh;
        print "Removed blocking ->wait in $sb_file.\n";
    }
}

# 2. Template and Asset Relativization
print "Starting Surgical Template Relativization (v12)...\n";

# In public static scripts, convert root-relative API calls to relative or base-aware
# 1) geostop.min.js: $.post("/_geolocation" -> $.post("_geolocation"
# 2) geostop.js: $.post('/_geolocation' -> $.post('_geolocation'
# 3) map-refresh.min.js: $.get("/_ajax_mapinfo/" -> $.get("_ajax_mapinfo/"
# 4) map-refresh.js: $.get('/_ajax_mapinfo/' -> $.get('_ajax_mapinfo/'

my @patterns = (
    [ qr{href="/_about"}, q{href="_about"} ],
    [ qr{href="/_datenschutz"}, q{href="_datenschutz"} ],
    [ qr{href="/_impressum"}, q{href="_impressum"} ],
    [ qr{href="/_backend"}, q{href="_backend"} ],
    [ qr{href="/_autostop"}, q{href="_autostop"} ],
    [ qr{href="/coverage/}, q{href="coverage/} ],
    [ qr{'\./_geolocation'}, q{'_geolocation'} ],
    [ qr{'/_geolocation'}, q{'_geolocation'} ],
    [ qr{"/_geolocation"}, q{"_geolocation"} ],
    [ qr{'\./_ajax_mapinfo/'}, q{'_ajax_mapinfo/'} ],
    [ qr{'/_ajax_mapinfo/'}, q{'_ajax_mapinfo/'} ],
    [ qr{"/_ajax_mapinfo/"}, q{"_ajax_mapinfo/"} ],
    [ qr{url\("/static/}, q{url("../static/} ],
    [ qr{url\(/static/}, q{url(../static/} ],
);

sub process_files {
    my $dir = shift;
    return unless -d $dir;
    
    find(sub {
        return unless -f $_;
        my $fname = $File::Find::name;
        
        # Read file
        open my $rfh, '<', $_ or return;
        my $fcontent = do { local $/; <$rfh> };
        close $rfh;
        
        my $changed = 0;
        
        # Apply patterns
        foreach my $p (@patterns) {
            my ($from, $to) = @$p;
            if ($fcontent =~ s/$from/$to/g) {
                $changed = 1;
            }
        }

        # Write back if changed
        if ($changed) {
            open my $wfh, '>', $_ or die "Can't write to $fname: $!\n";
            print $wfh $fcontent;
            close $wfh;
            print "  Relativized: $fname\n";
        }
    }, $dir);
}

process_files("/app/templates");
process_files("/app/public");

print "Ingress Patch v12 complete.\n";
