-keepattributes JavascriptInterface
-keepattributes *Annotation*
-keep class com.orderak.delivery.** { *; }
-keepclassmembers class * {
    @android.webkit.JavascriptInterface <methods>;
}
-dontwarn okhttp3.**
-dontwarn okio.**
-dontwarn org.codehaus.mojo.animal_sniffer.**
