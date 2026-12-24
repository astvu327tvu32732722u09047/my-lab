package com.example.assertlab;

import android.content.Context;
import android.content.Intent;
import android.os.Bundle;
import android.view.KeyEvent;
import android.view.MenuItem;
import android.view.View;
import android.view.inputmethod.EditorInfo;
import android.view.inputmethod.InputMethodManager;
import android.widget.ArrayAdapter;
import android.widget.Button;
import android.widget.EditText;
import android.widget.Spinner;
import android.widget.TextView;
import android.widget.Toast;

import androidx.activity.EdgeToEdge;
import androidx.annotation.NonNull;
import androidx.appcompat.app.AppCompatActivity;
import androidx.core.graphics.Insets;
import androidx.core.view.ViewCompat;
import androidx.core.view.WindowInsetsCompat;

import com.google.android.material.bottomnavigation.BottomNavigationView;

public class AssetsActivity extends AppCompatActivity {

    @Override
    protected void onCreate(Bundle savedInstanceState) {
        super.onCreate(savedInstanceState);
        EdgeToEdge.enable(this);
        setContentView(R.layout.activity_assets);

        ViewCompat.setOnApplyWindowInsetsListener(findViewById(R.id.main), (v, insets) -> {
            Insets systemBars = insets.getInsets(WindowInsetsCompat.Type.systemBars());
            v.setPadding(systemBars.left, systemBars.top, systemBars.right, systemBars.bottom);
            return insets;
        });

        EditText searchInput = findViewById(R.id.search_assets_input);
        searchInput.setOnEditorActionListener(new TextView.OnEditorActionListener() {
            @Override
            public boolean onEditorAction(TextView v, int actionId, KeyEvent event) {
                if (actionId == EditorInfo.IME_ACTION_SEARCH) {
                    String searchText = v.getText().toString();
                    Toast.makeText(AssetsActivity.this, "Searching for: " + searchText, Toast.LENGTH_SHORT).show();
                    InputMethodManager imm = (InputMethodManager) getSystemService(Context.INPUT_METHOD_SERVICE);
                    imm.hideSoftInputFromWindow(v.getWindowToken(), 0);
                    return true;
                }
                return false;
            }
        });

        Spinner classSpinner = findViewById(R.id.class_spinner);
        String[] classes = {"All Classes", "Equity", "Fixed Income", "Real Estate", "Commodities"};
        ArrayAdapter<String> classAdapter = new ArrayAdapter<>(this, android.R.layout.simple_spinner_item, classes);
        classAdapter.setDropDownViewResource(android.R.layout.simple_spinner_dropdown_item);
        classSpinner.setAdapter(classAdapter);

        Spinner riskSpinner = findViewById(R.id.risk_spinner);
        String[] risks = {"All Risks", "High", "Medium", "Low"};
        ArrayAdapter<String> riskAdapter = new ArrayAdapter<>(this, android.R.layout.simple_spinner_item, risks);
        riskAdapter.setDropDownViewResource(android.R.layout.simple_spinner_dropdown_item);
        riskSpinner.setAdapter(riskAdapter);

        Button addAssetButton = findViewById(R.id.add_asset_button);
        addAssetButton.setOnClickListener(new View.OnClickListener() {
            @Override
            public void onClick(View v) {
                startActivity(new Intent(AssetsActivity.this, AddAssetActivity.class));
            }
        });

        BottomNavigationView bottomNavigationView = findViewById(R.id.bottom_navigation);
        bottomNavigationView.setSelectedItemId(R.id.navigation_assets);
        bottomNavigationView.setOnItemSelectedListener(item -> {
            int itemId = item.getItemId();
            if (itemId == R.id.navigation_assets) {
                // Already on Assets screen
                return true;
            } else if (itemId == R.id.navigation_home) {
                startActivity(new Intent(AssetsActivity.this, DashboardActivity.class));
                return true;
            } else if (itemId == R.id.navigation_ai) {
                startActivity(new Intent(AssetsActivity.this, AiAnalyticsActivity.class));
                return true;
            } else if (itemId == R.id.navigation_portfolio) {
                startActivity(new Intent(AssetsActivity.this, PortfolioActivity.class));
                return true;
            } else if (itemId == R.id.navigation_more) {
                startActivity(new Intent(AssetsActivity.this, SettingsActivity.class));
                return true;
            }
            return false;
        });
    }
}
