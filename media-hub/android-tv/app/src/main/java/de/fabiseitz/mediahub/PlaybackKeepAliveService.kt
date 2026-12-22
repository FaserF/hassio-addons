package de.fabiseitz.mediahub

import android.app.NotificationChannel
import android.app.NotificationManager
import android.app.PendingIntent
import android.app.Service
import android.content.Intent
import android.content.pm.ServiceInfo
import android.os.Build
import android.os.IBinder
import android.support.v4.media.MediaMetadataCompat
import android.support.v4.media.session.MediaSessionCompat
import android.support.v4.media.session.PlaybackStateCompat
import androidx.core.app.NotificationCompat
import androidx.media.app.NotificationCompat.MediaStyle

class PlaybackKeepAliveService : Service() {
    companion object {
        const val ACTION_MEDIA_CMD = "de.fabiseitz.mediahub.MEDIA_CMD"
        const val EXTRA_CMD = "cmd"
    }

    private var mediaSession: MediaSessionCompat? = null

    override fun onBind(intent: Intent?): IBinder? = null

    private fun dispatchMediaCmd(cmd: String) {
        sendBroadcast(
            Intent(ACTION_MEDIA_CMD).apply {
                setPackage(packageName)
                putExtra(EXTRA_CMD, cmd)
            }
        )
    }

    private fun cmdPendingIntent(reqCode: Int, cmd: String): PendingIntent {
        val intent = Intent(this, PlaybackKeepAliveService::class.java).apply {
            action = ACTION_MEDIA_CMD
            putExtra(EXTRA_CMD, cmd)
        }
        return PendingIntent.getService(
            this,
            reqCode,
            intent,
            PendingIntent.FLAG_IMMUTABLE or PendingIntent.FLAG_UPDATE_CURRENT
        )
    }

    override fun onCreate() {
        super.onCreate()
        mediaSession = MediaSessionCompat(this, "ReveraMediaSession").apply {
            setCallback(
                object : MediaSessionCompat.Callback() {
                    override fun onPlay() = dispatchMediaCmd("play")
                    override fun onPause() = dispatchMediaCmd("pause")
                    override fun onSkipToNext() = dispatchMediaCmd("next")
                    override fun onSkipToPrevious() = dispatchMediaCmd("prev")
                }
            )
            isActive = true
        }
    }

    override fun onStartCommand(intent: Intent?, flags: Int, startId: Int): Int {
        if (intent?.action == ACTION_MEDIA_CMD) {
            intent.getStringExtra(EXTRA_CMD)?.let { dispatchMediaCmd(it) }
            return START_STICKY
        }

        val title = intent?.getStringExtra("title") ?: "Revera Media Hub"
        val artist = intent?.getStringExtra("artist") ?: "Playing"
        val playing = intent?.getBooleanExtra("playing", true) ?: true
        val channelId = "revera_playback"

        if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.O) {
            val mgr = getSystemService(NotificationManager::class.java)
            mgr.createNotificationChannel(
                NotificationChannel(channelId, "Revera Playback", NotificationManager.IMPORTANCE_LOW).apply {
                    description = "Active media playback controls"
                    setShowBadge(false)
                }
            )
        }

        mediaSession?.setMetadata(
            MediaMetadataCompat.Builder()
                .putString(MediaMetadataCompat.METADATA_KEY_TITLE, title)
                .putString(MediaMetadataCompat.METADATA_KEY_ARTIST, artist)
                .build()
        )
        mediaSession?.setPlaybackState(
            PlaybackStateCompat.Builder()
                .setActions(
                    PlaybackStateCompat.ACTION_PLAY or
                        PlaybackStateCompat.ACTION_PAUSE or
                        PlaybackStateCompat.ACTION_PLAY_PAUSE or
                        PlaybackStateCompat.ACTION_SKIP_TO_NEXT or
                        PlaybackStateCompat.ACTION_SKIP_TO_PREVIOUS
                )
                .setState(
                    if (playing) PlaybackStateCompat.STATE_PLAYING else PlaybackStateCompat.STATE_PAUSED,
                    0L,
                    1.0f
                )
                .build()
        )

        val openIntent = PendingIntent.getActivity(
            this,
            0,
            Intent(this, MainActivity::class.java),
            PendingIntent.FLAG_IMMUTABLE or PendingIntent.FLAG_UPDATE_CURRENT
        )

        val notif = NotificationCompat.Builder(this, channelId)
            .setContentTitle(title)
            .setContentText(artist)
            .setSmallIcon(R.mipmap.ic_launcher)
            .setContentIntent(openIntent)
            .setVisibility(NotificationCompat.VISIBILITY_PUBLIC)
            .setOngoing(playing)
            .addAction(android.R.drawable.ic_media_previous, "Previous", cmdPendingIntent(1, "prev"))
            .addAction(
                if (playing) android.R.drawable.ic_media_pause else android.R.drawable.ic_media_play,
                if (playing) "Pause" else "Play",
                cmdPendingIntent(2, if (playing) "pause" else "play")
            )
            .addAction(android.R.drawable.ic_media_next, "Next", cmdPendingIntent(3, "next"))
            .setStyle(
                MediaStyle()
                    .setMediaSession(mediaSession?.sessionToken)
                    .setShowActionsInCompactView(0, 1, 2)
            )
            .build()

        if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.Q) {
            startForeground(101, notif, ServiceInfo.FOREGROUND_SERVICE_TYPE_MEDIA_PLAYBACK)
        } else {
            startForeground(101, notif)
        }
        return START_STICKY
    }

    override fun onDestroy() {
        mediaSession?.release()
        mediaSession = null
        super.onDestroy()
    }
}
