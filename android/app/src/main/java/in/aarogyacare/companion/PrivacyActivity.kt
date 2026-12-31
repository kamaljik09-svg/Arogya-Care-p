package `in`.aarogyacare.companion

import android.app.Activity
import android.os.Bundle
import android.widget.ScrollView
import android.widget.TextView

class PrivacyActivity : Activity() {
    override fun onCreate(savedInstanceState: Bundle?) {
        super.onCreate(savedInstanceState)
        val pad = (24 * resources.displayMetrics.density).toInt()
        val text = TextView(this).apply { setText(R.string.privacy); textSize = 16f; setPadding(pad, pad * 3, pad, pad) }
        setContentView(ScrollView(this).apply { addView(text) })
    }
}
