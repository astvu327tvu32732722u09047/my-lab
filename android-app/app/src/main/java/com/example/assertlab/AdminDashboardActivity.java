package com.example.assertlab;

import android.content.Intent;
import android.os.Bundle;
import android.view.MenuItem;
import android.view.View;
import android.widget.ImageView;

import androidx.annotation.NonNull;
import androidx.appcompat.app.AppCompatActivity;
import androidx.cardview.widget.CardView;

import com.google.android.material.bottomnavigation.BottomNavigationView;
import com.google.android.material.navigation.NavigationBarView;

public class AdminDashboardActivity extends AppCompatActivity {

    @Override
    protected void onCreate(Bundle savedInstanceState) {
        super.onCreate(savedInstanceState);
        setContentView(R.layout.activity_admin_dashboard);

        ImageView backArrow = findViewById(R.id.back_arrow);
        backArrow.setOnClickListener(v -> finish());

        CardView addUserCard = findViewById(R.id.add_user_card);
        addUserCard.setOnClickListener(new View.OnClickListener() {
            @Override
            public void onClick(View v) {
                startActivity(new Intent(AdminDashboardActivity.this, UserManagementActivity.class));
            }
        });

        CardView reportsCard = findViewById(R.id.reports_card);
        reportsCard.setOnClickListener(new View.OnClickListener() {
            @Override
            public void onClick(View v) {
                startActivity(new Intent(AdminDashboardActivity.this, SystemReportsActivity.class));
            }
        });

        CardView settingsCard = findViewById(R.id.settings_card);
        settingsCard.setOnClickListener(new View.OnClickListener() {
            @Override
            public void onClick(View v) {
                startActivity(new Intent(AdminDashboardActivity.this, SystemSettingsActivity.class));
            }
        });

        BottomNavigationView bottomNavigationView = findViewById(R.id.admin_bottom_navigation);
        bottomNavigationView.setSelectedItemId(R.id.navigation_dashboard);
        bottomNavigationView.setOnItemSelectedListener(new NavigationBarView.OnItemSelectedListener() {
            @Override
            public boolean onNavigationItemSelected(@NonNull MenuItem item) {
                int itemId = item.getItemId();
                if (itemId == R.id.navigation_dashboard) {
                    // Current screen
                    return true;
                }
                if (itemId == R.id.navigation_users) {
                    startActivity(new Intent(AdminDashboardActivity.this, UserManagementActivity.class));
                    return true;
                }
                if (itemId == R.id.navigation_reports) {
                    startActivity(new Intent(AdminDashboardActivity.this, SystemReportsActivity.class));
                    return true;
                }
                if (itemId == R.id.navigation_settings) {
                    startActivity(new Intent(AdminDashboardActivity.this, SystemSettingsActivity.class));
                    return true;
                }
                return false;
            }
        });
    }
}
