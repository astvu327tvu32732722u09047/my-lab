package com.example.assertlab;

import android.os.Bundle;
import android.widget.ArrayAdapter;
import android.widget.Spinner;

import androidx.appcompat.app.AppCompatActivity;

public class AiAssignmentActivity extends AppCompatActivity {

    @Override
    protected void onCreate(Bundle savedInstanceState) {
        super.onCreate(savedInstanceState);
        setContentView(R.layout.activity_ai_assignment);

        Spinner assetSpinner = findViewById(R.id.asset_spinner);
        String[] assets = new String[]{
                "Choose an asset...",
                "High-Performance Microscope - Laboratory Equipment",
                "Centrifuge Machine - Laboratory Equipment",
                "Spectrometer System - Analysis Tools",
                "3D Bioprinter - Advanced Equipment",
                "PCR Thermal Cycler - Laboratory Equipment",
                "Incubator CO2 - Laboratory Equipment"
        };
        ArrayAdapter<String> assetAdapter = new ArrayAdapter<>(this, android.R.layout.simple_spinner_item, assets);
        assetAdapter.setDropDownViewResource(android.R.layout.simple_spinner_dropdown_item);
        assetSpinner.setAdapter(assetAdapter);

        Spinner assignmentTypeSpinner = findViewById(R.id.assignment_type_spinner);
        String[] assignmentTypes = new String[]{"Temporary", "Permanent"};
        ArrayAdapter<String> assignmentTypeAdapter = new ArrayAdapter<>(this, android.R.layout.simple_spinner_item, assignmentTypes);
        assignmentTypeAdapter.setDropDownViewResource(android.R.layout.simple_spinner_dropdown_item);
        assignmentTypeSpinner.setAdapter(assignmentTypeAdapter);
    }
}
