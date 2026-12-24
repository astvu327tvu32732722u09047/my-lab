package com.example.assertlab;

import android.os.Bundle;
import android.view.View;
import android.widget.Button;
import android.widget.TextView;
import android.widget.Toast;

import androidx.appcompat.app.AppCompatActivity;

import com.google.android.material.textfield.TextInputEditText;

public class UserSignupActivity extends AppCompatActivity {

    private TextInputEditText emailInput, passwordInput, fullNameInput, ageInput;

    @Override
    protected void onCreate(Bundle savedInstanceState) {
        super.onCreate(savedInstanceState);
        setContentView(R.layout.activity_user_signup);

        emailInput = findViewById(R.id.email_signup);
        passwordInput = findViewById(R.id.password_signup);
        fullNameInput = findViewById(R.id.full_name_signup);
        ageInput = findViewById(R.id.age_signup);

        Button signUpButton = findViewById(R.id.sign_up_button);
        signUpButton.setOnClickListener(new View.OnClickListener() {
            @Override
            public void onClick(View v) {
                handleSignUp();
            }
        });

        TextView signInLink = findViewById(R.id.sign_in_link);
        signInLink.setOnClickListener(new View.OnClickListener() {
            @Override
            public void onClick(View v) {
                finish(); // Go back to Login
            }
        });
    }

    private void handleSignUp() {
        String email = emailInput.getText().toString().trim();
        String password = passwordInput.getText().toString().trim();
        String fullName = fullNameInput.getText().toString().trim();
        String ageStr = ageInput.getText().toString().trim();

        if (email.isEmpty() || password.isEmpty() || fullName.isEmpty() || ageStr.isEmpty()) {
            Toast.makeText(this, "Please fill all fields", Toast.LENGTH_SHORT).show();
            return;
        }

        int age;
        try {
            age = Integer.parseInt(ageStr);
        } catch (NumberFormatException e) {
            ageInput.setError("Invalid Age");
            return;
        }

        com.example.assertlab.network.ApiService apiService = com.example.assertlab.network.ApiClient.getClient().create(com.example.assertlab.network.ApiService.class);
        retrofit2.Call<com.example.assertlab.model.LoginResponse> call = apiService.signup(new com.example.assertlab.model.SignupRequest(email, password, fullName, age));

        call.enqueue(new retrofit2.Callback<com.example.assertlab.model.LoginResponse>() {
            @Override
            public void onResponse(retrofit2.Call<com.example.assertlab.model.LoginResponse> call, retrofit2.Response<com.example.assertlab.model.LoginResponse> response) {
                if (response.isSuccessful() && response.body() != null) {
                    if ("success".equals(response.body().getStatus())) {
                        Toast.makeText(UserSignupActivity.this, "Signup Successful!", Toast.LENGTH_SHORT).show();
                        finish(); // Return to login
                    } else {
                        Toast.makeText(UserSignupActivity.this, "Error: " + response.body().getMessage(), Toast.LENGTH_LONG).show();
                    }
                } else {
                    // Handle 400/500 errors
                    try {
                        String errorStr = "";
                        if (response.errorBody() != null) {
                            errorStr = response.errorBody().string();
                        }
                        
                        // Log the raw error for debugging
                        android.util.Log.e("SignupError", "Code: " + response.code() + " Body: " + errorStr);

                        if (response.code() >= 500) {
                            Toast.makeText(UserSignupActivity.this, "Server Error (500). Check python terminal.", Toast.LENGTH_LONG).show();
                        } else {
                            try {
                                com.google.gson.Gson gson = new com.google.gson.Gson();
                                com.example.assertlab.model.LoginResponse errorResponse = gson.fromJson(errorStr, com.example.assertlab.model.LoginResponse.class);
                                if (errorResponse != null && errorResponse.getMessage() != null) {
                                    Toast.makeText(UserSignupActivity.this, "Failed: " + errorResponse.getMessage(), Toast.LENGTH_LONG).show();
                                } else {
                                    Toast.makeText(UserSignupActivity.this, "Signup Failed: " + response.code(), Toast.LENGTH_SHORT).show();
                                }
                            } catch (Exception parseEx) {
                                // Fallback if JSON parse fails
                                Toast.makeText(UserSignupActivity.this, "Signup Failed: " + response.code() + " (Invalid JSON)", Toast.LENGTH_SHORT).show();
                            }
                        }
                    } catch (Exception e) {
                        e.printStackTrace();
                        Toast.makeText(UserSignupActivity.this, "Signup Failed (Unknown Error)", Toast.LENGTH_SHORT).show();
                    }
                }
            }

            @Override
            public void onFailure(retrofit2.Call<com.example.assertlab.model.LoginResponse> call, Throwable t) {
                Toast.makeText(UserSignupActivity.this, "Network Error: " + t.getMessage(), Toast.LENGTH_LONG).show();
            }
        });
    }
}
