package com.example.assertlab;

import android.os.Bundle;
import android.view.View;
import android.widget.ArrayAdapter;
import android.widget.Button;
import android.widget.Spinner;
import android.widget.Toast;

import androidx.appcompat.app.AppCompatActivity;

public class AddAssetActivity extends AppCompatActivity {

    @Override
    protected void onCreate(Bundle savedInstanceState) {
        super.onCreate(savedInstanceState);
        setContentView(R.layout.activity_add_asset);

        Spinner categorySpinner = findViewById(R.id.category_spinner);
        String[] categories = new String[]{
                "Select category",
                "Laboratory Equipment",
                "Analysis Tools",
                "Advanced Equipment"
        };

        ArrayAdapter<String> adapter = new ArrayAdapter<>(this, android.R.layout.simple_spinner_item, categories);
        adapter.setDropDownViewResource(android.R.layout.simple_spinner_dropdown_item);
        categorySpinner.setAdapter(adapter);

        Button saveAssetButton = findViewById(R.id.save_asset_button);
        saveAssetButton.setOnClickListener(new View.OnClickListener() {
            @Override
            public void onClick(View v) {
                // In a real app, you would save the asset data here.
                Toast.makeText(AddAssetActivity.this, "Asset Saved!", Toast.LENGTH_SHORT).show();
                finish();
            }
        });
    }
}
