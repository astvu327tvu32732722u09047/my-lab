package com.example.assertlab;

import android.os.Bundle;
import android.view.View;
import android.widget.Button;
import android.widget.TextView;

import androidx.appcompat.app.AppCompatActivity;

public class AnalysisResultsActivity extends AppCompatActivity {

    @Override
    protected void onCreate(Bundle savedInstanceState) {
        super.onCreate(savedInstanceState);
        setContentView(R.layout.activity_analysis_results);

        TextView scoreText = findViewById(R.id.score_text);
        TextView statusText = findViewById(R.id.status_text);
        TextView detailsText = findViewById(R.id.details_text);
        Button scanAgainButton = findViewById(R.id.scan_again_button);

        int score = getIntent().getIntExtra("damage_score", 0);
        String status = getIntent().getStringExtra("damage_status");
        String details = getIntent().getStringExtra("analysis_details");

        scoreText.setText(score + "%");
        statusText.setText(status != null ? status.toUpperCase() : "UNKNOWN");
        detailsText.setText(details != null ? details : "Analysis completed.");

        if (score < 50) {
            scoreText.setTextColor(android.graphics.Color.parseColor("#4CAF50")); // Green
            statusText.setTextColor(android.graphics.Color.parseColor("#4CAF50"));
            statusText.setBackgroundColor(android.graphics.Color.parseColor("#E8F5E9"));
        } else if (score < 75) {
            scoreText.setTextColor(android.graphics.Color.parseColor("#FF9800")); // Orange
            statusText.setTextColor(android.graphics.Color.parseColor("#FF9800"));
            statusText.setBackgroundColor(android.graphics.Color.parseColor("#FFF3E0"));
        } else {
            scoreText.setTextColor(android.graphics.Color.parseColor("#D32F2F")); // Red
            statusText.setTextColor(android.graphics.Color.parseColor("#D32F2F"));
            statusText.setBackgroundColor(android.graphics.Color.parseColor("#FFEBEE"));
        }

        scanAgainButton.setOnClickListener(new View.OnClickListener() {
            @Override
            public void onClick(View v) {
                finish();
            }
        });
    }
}
