package com.example.assertlab;

import android.content.Intent;
import android.os.Bundle;
import android.view.LayoutInflater;
import android.view.MenuItem;
import android.view.View;
import android.widget.Button;
import android.widget.ImageView;
import android.widget.LinearLayout;
import android.widget.TextView;
import android.widget.Toast;

import androidx.annotation.NonNull;
import androidx.appcompat.app.AppCompatActivity;

import com.example.assertlab.model.UserModel;
import com.example.assertlab.network.ApiClient;
import com.example.assertlab.network.ApiService;
import com.google.android.material.bottomnavigation.BottomNavigationView;

import java.util.List;

import retrofit2.Call;
import retrofit2.Callback;
import retrofit2.Response;

public class UserManagementActivity extends AppCompatActivity {

    private LinearLayout userListContainer;

    @Override
    protected void onCreate(Bundle savedInstanceState) {
        super.onCreate(savedInstanceState);
        setContentView(R.layout.activity_user_management);

        userListContainer = findViewById(R.id.user_list_container);

        ImageView logoutIcon = findViewById(R.id.logout_icon);
        logoutIcon.setOnClickListener(new View.OnClickListener() {
            @Override
            public void onClick(View v) {
                Intent intent = new Intent(UserManagementActivity.this, MainActivity.class);
                intent.addFlags(Intent.FLAG_ACTIVITY_CLEAR_TOP | Intent.FLAG_ACTIVITY_NEW_TASK);
                startActivity(intent);
                finish();
            }
        });

        Button addNewUserButton = findViewById(R.id.add_new_user_button);
        addNewUserButton.setOnClickListener(new View.OnClickListener() {
            @Override
            public void onClick(View v) {
                startActivity(new Intent(UserManagementActivity.this, AddNewUserActivity.class));
            }
        });

        BottomNavigationView bottomNavigationView = findViewById(R.id.admin_bottom_navigation);
        bottomNavigationView.setSelectedItemId(R.id.navigation_users);

        bottomNavigationView.setOnItemSelectedListener(new BottomNavigationView.OnItemSelectedListener() {
            @Override
            public boolean onNavigationItemSelected(@NonNull MenuItem item) {
                int itemId = item.getItemId();
                if (itemId == R.id.navigation_users) {
                    // Already on Users screen
                    return true;
                } else if (itemId == R.id.navigation_dashboard) {
                    startActivity(new Intent(UserManagementActivity.this, AdminDashboardActivity.class));
                    return true;
                } else if (itemId == R.id.navigation_reports) {
                    startActivity(new Intent(UserManagementActivity.this, SystemReportsActivity.class));
                    return true;
                } else if (itemId == R.id.navigation_settings) {
                    startActivity(new Intent(UserManagementActivity.this, SystemSettingsActivity.class));
                    return true;
                }
                return false;
            }
        });
    }

    @Override
    protected void onResume() {
        super.onResume();
        loadUsers();
    }

    private void loadUsers() {
        ApiService apiService = ApiClient.getClient().create(ApiService.class);
        apiService.getUsers().enqueue(new Callback<List<UserModel>>() {
            @Override
            public void onResponse(Call<List<UserModel>> call, Response<List<UserModel>> response) {
                if (response.isSuccessful() && response.body() != null) {
                    displayUsers(response.body());
                } else {
                    Toast.makeText(UserManagementActivity.this, "Failed to load users", Toast.LENGTH_SHORT).show();
                }
            }

            @Override
            public void onFailure(Call<List<UserModel>> call, Throwable t) {
                Toast.makeText(UserManagementActivity.this, "Network Error: " + t.getMessage(), Toast.LENGTH_SHORT).show();
            }
        });
    }

    private void displayUsers(List<UserModel> users) {
        userListContainer.removeAllViews();
        LayoutInflater inflater = LayoutInflater.from(this);

        for (UserModel user : users) {
            View view = inflater.inflate(R.layout.item_user, userListContainer, false);
            
            TextView nameText = view.findViewById(R.id.user_name);
            TextView emailText = view.findViewById(R.id.user_email);
            TextView statusText = view.findViewById(R.id.user_status);

            nameText.setText(user.getFullName());
            emailText.setText(user.getEmail());

            if (user.isActive()) {
                statusText.setText("Active");
                statusText.setTextColor(android.graphics.Color.parseColor("#4CAF50"));
                statusText.setBackgroundResource(R.drawable.status_active_background);
            } else {
                statusText.setText("Inactive");
                statusText.setTextColor(android.graphics.Color.parseColor("#757575"));
                statusText.setBackgroundResource(R.drawable.status_inactive_background);
            }

            userListContainer.addView(view);
        }
    }
}
