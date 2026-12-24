package com.example.assertlab;

import android.content.Intent;
import android.os.Bundle;
import android.view.View;
import android.widget.Button;
import android.widget.EditText;
import android.widget.ImageView;
import android.widget.Toast;

import androidx.appcompat.app.AppCompatActivity;

import com.example.assertlab.model.LoginResponse;
import com.example.assertlab.model.SignupRequest;
import com.example.assertlab.network.ApiClient;
import com.example.assertlab.network.ApiService;

import retrofit2.Call;
import retrofit2.Callback;
import retrofit2.Response;

public class AddNewUserActivity extends AppCompatActivity {

    private EditText fullNameInput;
    private EditText emailInput;
    private EditText passwordInput;
    private EditText ageInput;
    private androidx.appcompat.widget.SwitchCompat activeSwitch;
    private Button saveUserButton;
    private Button subscribeButton;
    private ImageView backArrow;

    @Override
    protected void onCreate(Bundle savedInstanceState) {
        super.onCreate(savedInstanceState);
        setContentView(R.layout.activity_add_new_user);

        // Initialize Views
        fullNameInput = findViewById(R.id.full_name_input);
        emailInput = findViewById(R.id.email_address_input);
        passwordInput = findViewById(R.id.password_input);
        ageInput = findViewById(R.id.age_input);
        activeSwitch = findViewById(R.id.active_switch);
        saveUserButton = findViewById(R.id.save_user_button);
        subscribeButton = findViewById(R.id.subscribe_button);
        backArrow = findViewById(R.id.back_arrow);

        saveUserButton.setOnClickListener(new View.OnClickListener() {
            @Override
            public void onClick(View v) {
                saveUser();
            }
        });

        subscribeButton.setOnClickListener(new View.OnClickListener() {
            @Override
            public void onClick(View v) {
                Intent intent = new Intent(AddNewUserActivity.this, SubscriptionActivity.class);
                startActivity(intent);
            }
        });

        backArrow.setOnClickListener(new View.OnClickListener() {
            @Override
            public void onClick(View v) {
                finish();
            }
        });
    }

    private void saveUser() {
        String fullName = fullNameInput.getText().toString().trim();
        String email = emailInput.getText().toString().trim();
        String password = passwordInput.getText().toString().trim();
        String ageStr = ageInput.getText().toString().trim();

        if (fullName.isEmpty() || email.isEmpty() || password.isEmpty() || ageStr.isEmpty()) {
            Toast.makeText(this, "Please fill all fields", Toast.LENGTH_SHORT).show();
            return;
        }

        if (password.length() < 6) {
            Toast.makeText(this, "Password must be at least 6 characters", Toast.LENGTH_SHORT).show();
            return;
        }

        int age;
        try {
            age = Integer.parseInt(ageStr);
        } catch (NumberFormatException e) {
            Toast.makeText(this, "Invalid Age", Toast.LENGTH_SHORT).show();
            return;
        }

        boolean isActive = activeSwitch.isChecked();
        ApiService apiService = ApiClient.getClient().create(ApiService.class);
        SignupRequest request = new SignupRequest(email, password, fullName, age, isActive);

        apiService.signup(request).enqueue(new Callback<LoginResponse>() {
            @Override
            public void onResponse(Call<LoginResponse> call, Response<LoginResponse> response) {
                if (response.isSuccessful() && response.body() != null) {
                    if ("success".equals(response.body().getStatus())) {
                        Toast.makeText(AddNewUserActivity.this, "User Added Successfully", Toast.LENGTH_SHORT).show();
                        finish();
                    } else {
                        Toast.makeText(AddNewUserActivity.this, "Error: " + response.body().getMessage(), Toast.LENGTH_LONG).show();
                    }
                } else {
                     try {
                        String errorBody = response.errorBody() != null ? response.errorBody().string() : "Unknown Error";
                        Toast.makeText(AddNewUserActivity.this, "Error " + response.code() + ": " + errorBody, Toast.LENGTH_LONG).show();
                    } catch (Exception e) {
                        Toast.makeText(AddNewUserActivity.this, "Error " + response.code(), Toast.LENGTH_LONG).show();
                    }
                }
            }

            @Override
            public void onFailure(Call<LoginResponse> call, Throwable t) {
                Toast.makeText(AddNewUserActivity.this, "Network Error: " + t.getMessage(), Toast.LENGTH_SHORT).show();
            }
        });
    }
}
