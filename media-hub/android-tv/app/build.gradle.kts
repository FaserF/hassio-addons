plugins {
    id("com.android.application")
    id("org.jetbrains.kotlin.android")
}

android {
    namespace = "io.github.faserf.revera.tv"
    compileSdk = 35

    defaultConfig {
        applicationId = "io.github.faserf.revera.tv"
        minSdk = 26
        targetSdk = 35
        versionCode = 1
        versionName = "1.1.0"
        val baseUrl = (project.findProperty("BASE_URL") as String?) ?: "http://homeassistant.local:8198"
        buildConfigField("String", "BASE_URL", "\"$baseUrl\"")
        buildConfigField("String", "TV_URL", "\"$baseUrl/tv\"")
    }

    buildFeatures {
        buildConfig = true
    }

    buildTypes {
        release {
            isMinifyEnabled = false
        }
    }

    compileOptions {
        sourceCompatibility = JavaVersion.VERSION_17
        targetCompatibility = JavaVersion.VERSION_17
    }
    kotlinOptions {
        jvmTarget = "17"
    }
}

dependencies {
    implementation("androidx.core:core-ktx:1.15.0")
    implementation("androidx.appcompat:appcompat:1.7.0")
    implementation("androidx.webkit:webkit:1.12.1")
}
