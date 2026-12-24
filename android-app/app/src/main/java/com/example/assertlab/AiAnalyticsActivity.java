package com.example.assertlab;

import android.content.Intent;
import android.net.Uri;
import android.os.Bundle;
import android.view.View;
import android.widget.ArrayAdapter;
import android.widget.Button;
import android.widget.ImageView;
import android.widget.LinearLayout;
import android.widget.Spinner;

import androidx.activity.EdgeToEdge;
import androidx.activity.result.ActivityResultLauncher;
import androidx.activity.result.contract.ActivityResultContracts;
import androidx.appcompat.app.AppCompatActivity;
import androidx.core.graphics.Insets;
import androidx.core.view.ViewCompat;
import androidx.core.view.WindowInsetsCompat;

public class AiAnalyticsActivity extends AppCompatActivity {

    private Uri selectedImageUri;
    private ImageView imagePreview;
    private LinearLayout uploadAssetSection;
    private ActivityResultLauncher<String> mGetContent;

    @Override
    protected void onCreate(Bundle savedInstanceState) {
        super.onCreate(savedInstanceState);
        EdgeToEdge.enable(this);
        setContentView(R.layout.activity_ai_analytics);

        imagePreview = findViewById(R.id.image_preview);
        uploadAssetSection = findViewById(R.id.upload_asset_section);

        ViewCompat.setOnApplyWindowInsetsListener(findViewById(R.id.main), (v, insets) -> {
            Insets systemBars = insets.getInsets(WindowInsetsCompat.Type.systemBars());
            v.setPadding(systemBars.left, systemBars.top, systemBars.right, systemBars.bottom);
            return insets;
        });

        mGetContent = registerForActivityResult(new ActivityResultContracts.GetContent(),
            (Uri uri) -> {
                if (uri != null) {
                    selectedImageUri = uri;
                    imagePreview.setImageURI(uri);
                    imagePreview.setVisibility(View.VISIBLE);
                    uploadAssetSection.setVisibility(View.GONE);
                }
            });

        Button startAnalysisButton = findViewById(R.id.start_analysis_button);
        startAnalysisButton.setOnClickListener(new View.OnClickListener() {
            @Override
            public void onClick(View v) {
                if (selectedImageUri != null) {
                    uploadImage(selectedImageUri);
                } else {
                    android.widget.Toast.makeText(AiAnalyticsActivity.this, "Please select an image first", android.widget.Toast.LENGTH_SHORT).show();
                }
            }
        });

        uploadAssetSection.setOnClickListener(new View.OnClickListener() {
            @Override
            public void onClick(View v) {
                mGetContent.launch("image/*");
            }
        });

        ImageView closeButton = findViewById(R.id.close_button);
        closeButton.setOnClickListener(new View.OnClickListener() {
            @Override
            public void onClick(View v) {
                finish();
            }
        });

        Spinner assetSpinner = findViewById(R.id.asset_spinner);
        String[] assets = new String[]{"Choose an asset...", "High-Performance Microscope - Laboratory Equipment", "Centrifuge Machine - Laboratory Equipment", "Spectrometer System - Analysis Tools", "3D Bioprinter - Advanced Equipment", "PCR Thermal Cycler - Laboratory Equipment", "Incubator CO2 - Laboratory Equipment"};
        ArrayAdapter<String> adapter = new ArrayAdapter<>(this, android.R.layout.simple_spinner_item, assets);
        adapter.setDropDownViewResource(android.R.layout.simple_spinner_dropdown_item);
        assetSpinner.setAdapter(adapter);
    }

    private void uploadImage(Uri uri) {
        try {
            java.io.File file = getFileFromUri(uri);
            if (file != null) {
                okhttp3.RequestBody requestFile = okhttp3.RequestBody.create(okhttp3.MediaType.parse("image/*"), file);
                okhttp3.MultipartBody.Part body = okhttp3.MultipartBody.Part.createFormData("image", file.getName(), requestFile);

                com.example.assertlab.network.ApiService apiService = com.example.assertlab.network.ApiClient.getClient().create(com.example.assertlab.network.ApiService.class);
                retrofit2.Call<com.example.assertlab.model.AnalysisResponse> call = apiService.analyzeAsset(body);

                android.app.ProgressDialog pd = new android.app.ProgressDialog(this);
                pd.setMessage("AI Analyzing...");
                pd.show();

                call.enqueue(new retrofit2.Callback<com.example.assertlab.model.AnalysisResponse>() {
                    @Override
                    public void onResponse(retrofit2.Call<com.example.assertlab.model.AnalysisResponse> call, retrofit2.Response<com.example.assertlab.model.AnalysisResponse> response) {
                        pd.dismiss();
                        if (response.isSuccessful() && response.body() != null) {
                            com.example.assertlab.model.AnalysisResponse result = response.body();
                            Intent intent = new Intent(AiAnalyticsActivity.this, AnalysisResultsActivity.class);
                            intent.putExtra("damage_score", result.getDamageScore());
                            intent.putExtra("damage_status", result.getDamageStatus());
                            intent.putExtra("analysis_details", result.getAnalysisDetails());
                            startActivity(intent);
                        } else {
                            try {
                                String errorJson = response.errorBody().string();
                                org.json.JSONObject jsonObject = new org.json.JSONObject(errorJson);
                                String errorMsg = jsonObject.optString("message", "Analysis Failed");
                                android.widget.Toast.makeText(AiAnalyticsActivity.this, errorMsg, android.widget.Toast.LENGTH_LONG).show();
                            } catch (Exception e) {
                                android.widget.Toast.makeText(AiAnalyticsActivity.this, "Analysis Failed: " + response.code(), android.widget.Toast.LENGTH_SHORT).show();
                            }
                        }
                    }

                    @Override
                    public void onFailure(retrofit2.Call<com.example.assertlab.model.AnalysisResponse> call, Throwable t) {
                        pd.dismiss();
                        android.widget.Toast.makeText(AiAnalyticsActivity.this, "Network Error: " + t.getMessage(), android.widget.Toast.LENGTH_SHORT).show();
                    }
                });
            }
        } catch (Exception e) {
            e.printStackTrace();
            android.widget.Toast.makeText(this, "Error processing file", android.widget.Toast.LENGTH_SHORT).show();
        }
    }

    private java.io.File getFileFromUri(Uri uri) throws java.io.IOException {
        java.io.InputStream inputStream = getContentResolver().openInputStream(uri);
        java.io.File file = new java.io.File(getCacheDir(), "upload_image.jpg");
        java.io.FileOutputStream outputStream = new java.io.FileOutputStream(file);
        byte[] buffer = new byte[1024];
        int length;
        while ((length = inputStream.read(buffer)) > 0) {
            outputStream.write(buffer, 0, length);
        }
        outputStream.close();
        inputStream.close();
        return file;
    }
}
