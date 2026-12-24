package com.example.assertlab.model;

import com.google.gson.annotations.SerializedName;

public class LoginResponse {
    @SerializedName("status")
    private String status;
    @SerializedName("message")
    private String message;
    @SerializedName("user_id")
    private int userId;
    @SerializedName("email")
    private String email;
    @SerializedName("is_admin")
    private boolean isAdmin;

    public String getStatus() {
        return status;
    }

    public boolean isAdmin() {
        return isAdmin;
    }

    public String getMessage() {
        return message;
    }

    public int getUserId() {
        return userId;
    }

    public String getEmail() {
        return email;
    }
}
