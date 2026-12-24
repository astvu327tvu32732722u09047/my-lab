package com.example.assertlab;

import android.content.Intent;
import android.os.Bundle;
import android.view.MenuItem;
import android.view.View;
import android.widget.LinearLayout;

import androidx.annotation.NonNull;
import androidx.appcompat.app.AppCompatActivity;

import com.google.android.material.bottomnavigation.BottomNavigationView;
import com.google.android.material.navigation.NavigationBarView;
import com.google.android.material.tabs.TabLayout;

public class PortfolioActivity extends AppCompatActivity {

    @Override
    protected void onCreate(Bundle savedInstanceState) {
        super.onCreate(savedInstanceState);
        setContentView(R.layout.activity_portfolio);

        TabLayout tabLayout = findViewById(R.id.tab_layout);
        final LinearLayout assetAllocationContent = findViewById(R.id.asset_allocation_content);
        final LinearLayout performanceContent = findViewById(R.id.performance_content);
        final LinearLayout topHoldingsContent = findViewById(R.id.top_holdings_content);

        tabLayout.addOnTabSelectedListener(new TabLayout.OnTabSelectedListener() {
            @Override
            public void onTabSelected(TabLayout.Tab tab) {
                switch (tab.getPosition()) {
                    case 0:
                        assetAllocationContent.setVisibility(View.VISIBLE);
                        performanceContent.setVisibility(View.GONE);
                        topHoldingsContent.setVisibility(View.GONE);
                        break;
                    case 1:
                        assetAllocationContent.setVisibility(View.GONE);
                        performanceContent.setVisibility(View.VISIBLE);
                        topHoldingsContent.setVisibility(View.GONE);
                        break;
                    case 2:
                        assetAllocationContent.setVisibility(View.GONE);
                        performanceContent.setVisibility(View.GONE);
                        topHoldingsContent.setVisibility(View.VISIBLE);
                        break;
                }
            }

            @Override
            public void onTabUnselected(TabLayout.Tab tab) {

            }

            @Override
            public void onTabReselected(TabLayout.Tab tab) {

            }
        });

        BottomNavigationView bottomNavigationView = findViewById(R.id.bottom_navigation);
        bottomNavigationView.setSelectedItemId(R.id.navigation_portfolio);

        bottomNavigationView.setOnItemSelectedListener(new NavigationBarView.OnItemSelectedListener() {
            @Override
            public boolean onNavigationItemSelected(@NonNull MenuItem item) {
                if (item.getItemId() == R.id.navigation_assets) {
                    // You can add the AssetsActivity here
                    return true;
                }
                if (item.getItemId() == R.id.navigation_ai) {
                    startActivity(new Intent(PortfolioActivity.this, AiAnalyticsActivity.class));
                    return true;
                }
                if (item.getItemId() == R.id.navigation_more) {
                    startActivity(new Intent(PortfolioActivity.this, SettingsActivity.class));
                    return true;
                }
                return false;
            }
        });
    }
}