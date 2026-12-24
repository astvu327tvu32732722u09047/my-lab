package com.example.assertlab;

import android.content.Intent;
import android.os.Bundle;
import android.view.MenuItem;
import android.view.View;
import android.widget.ImageView;
import android.widget.TextView;
import android.widget.Toast;

import androidx.annotation.NonNull;
import androidx.appcompat.app.AppCompatActivity;

import com.example.assertlab.model.SystemReportsResponse;
import com.example.assertlab.network.ApiClient;
import com.example.assertlab.network.ApiService;
import com.example.assertlab.view.BarChartView;
import com.example.assertlab.view.DonutChartView;
import com.google.android.material.bottomnavigation.BottomNavigationView;

import retrofit2.Call;
import retrofit2.Callback;
import retrofit2.Response;

public class SystemReportsActivity extends AppCompatActivity {

    private BarChartView barChartView;
    private DonutChartView donutChartView;
    private TextView legendActiveText;
    private TextView legendInactiveText;
    private TextView legendPendingText;

    @Override
    protected void onCreate(Bundle savedInstanceState) {
        super.onCreate(savedInstanceState);
        setContentView(R.layout.activity_system_reports);

        // Bind Views
        barChartView = findViewById(R.id.bar_chart_view);
        donutChartView = findViewById(R.id.donut_chart_view);
        legendActiveText = findViewById(R.id.legend_active_text);
        legendInactiveText = findViewById(R.id.legend_inactive_text);
        legendPendingText = findViewById(R.id.legend_pending_text);

        // Logout Arrow/Icon click listener
        ImageView logoutIcon = findViewById(R.id.logout_icon);
        logoutIcon.setOnClickListener(new View.OnClickListener() {
            @Override
            public void onClick(View v) {
                Intent intent = new Intent(SystemReportsActivity.this, MainActivity.class);
                intent.addFlags(Intent.FLAG_ACTIVITY_CLEAR_TOP | Intent.FLAG_ACTIVITY_NEW_TASK);
                startActivity(intent);
                finish();
            }
        });

        // Bottom Navigation Bar Setup
        BottomNavigationView bottomNavigationView = findViewById(R.id.admin_bottom_navigation);
        bottomNavigationView.setSelectedItemId(R.id.navigation_reports);
        bottomNavigationView.setOnItemSelectedListener(new BottomNavigationView.OnItemSelectedListener() {
            @Override
            public boolean onNavigationItemSelected(@NonNull MenuItem item) {
                int itemId = item.getItemId();
                if (itemId == R.id.navigation_reports) {
                    // Already on System Reports
                    return true;
                } else if (itemId == R.id.navigation_dashboard) {
                    startActivity(new Intent(SystemReportsActivity.this, AdminDashboardActivity.class));
                    return true;
                } else if (itemId == R.id.navigation_users) {
                    startActivity(new Intent(SystemReportsActivity.this, UserManagementActivity.class));
                    return true;
                } else if (itemId == R.id.navigation_settings) {
                    startActivity(new Intent(SystemReportsActivity.this, SystemSettingsActivity.class));
                    return true;
                }
                return false;
            }
        });
    }

    @Override
    protected void onResume() {
        super.onResume();
        loadReportsData();
    }

    private void loadReportsData() {
        ApiService apiService = ApiClient.getClient().create(ApiService.class);
        apiService.getSystemReports().enqueue(new Callback<SystemReportsResponse>() {
            @Override
            public void onResponse(Call<SystemReportsResponse> call, Response<SystemReportsResponse> response) {
                if (response.isSuccessful() && response.body() != null) {
                    SystemReportsResponse reports = response.body();
                    updateCharts(reports);
                } else {
                    Toast.makeText(SystemReportsActivity.this, "Failed to load report metrics", Toast.LENGTH_SHORT).show();
                }
            }

            @Override
            public void onFailure(Call<SystemReportsResponse> call, Throwable t) {
                Toast.makeText(SystemReportsActivity.this, "Network Error: " + t.getMessage(), Toast.LENGTH_SHORT).show();
            }
        });
    }

    private void updateCharts(SystemReportsResponse reports) {
        if (reports == null) return;

        // Populate Bar Chart
        if (reports.getUserGrowth() != null) {
            barChartView.setData(reports.getUserGrowth());
        }

        // Populate Donut Chart
        donutChartView.setData(
                reports.getTotalUsers(),
                reports.getActivePercentage(),
                reports.getInactivePercentage(),
                reports.getPendingPercentage()
        );

        // Update Legend Texts
        legendActiveText.setText("Active " + reports.getActivePercentage() + "%");
        legendInactiveText.setText("Inactive " + reports.getInactivePercentage() + "%");
        legendPendingText.setText("Pending " + reports.getPendingPercentage() + "%");
    }
}