package com.example.assertlab;

import android.content.Intent;
import android.os.Bundle;
import android.view.MenuItem;

import androidx.annotation.NonNull;
import androidx.appcompat.app.AppCompatActivity;

import com.google.android.material.bottomnavigation.BottomNavigationView;
import com.google.android.material.navigation.NavigationBarView;

public class SettingsActivity extends AppCompatActivity {

    @Override
    protected void onCreate(Bundle savedInstanceState) {
        super.onCreate(savedInstanceState);
        setContentView(R.layout.activity_settings);

        BottomNavigationView bottomNavigationView = findViewById(R.id.bottom_navigation);
        bottomNavigationView.setSelectedItemId(R.id.navigation_more);

        bottomNavigationView.setOnItemSelectedListener(new NavigationBarView.OnItemSelectedListener() {
            @Override
            public boolean onNavigationItemSelected(@NonNull MenuItem item) {
                if (item.getItemId() == R.id.navigation_assets) {
                    // You can add the AssetsActivity here
                    return true;
                }
                if (item.getItemId() == R.id.navigation_ai) {
                    startActivity(new Intent(SettingsActivity.this, AiAnalyticsActivity.class));
                    return true;
                }
                if (item.getItemId() == R.id.navigation_portfolio) {
                    startActivity(new Intent(SettingsActivity.this, PortfolioActivity.class));
                    return true;
                }
                return false;
            }
        });
    }
}