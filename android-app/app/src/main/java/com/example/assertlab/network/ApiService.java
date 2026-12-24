package com.example.assertlab.network;

import com.example.assertlab.model.LoginRequest;
import com.example.assertlab.model.LoginResponse;
import com.example.assertlab.model.SignupRequest;
import com.example.assertlab.model.UserModel;
import com.example.assertlab.model.SystemReportsResponse;

import java.util.List;

import retrofit2.Call;
import retrofit2.http.Body;
import retrofit2.http.GET;
import retrofit2.http.POST;

public interface ApiService {
    @POST("api/login/")
    Call<LoginResponse> login(@Body LoginRequest request);

    @POST("api/register/")
    Call<LoginResponse> signup(@Body SignupRequest request);

    @GET("api/users/")
    Call<List<UserModel>> getUsers();

    @GET("api/system-reports/")
    Call<SystemReportsResponse> getSystemReports();

    @retrofit2.http.Multipart
    @POST("api/analyze/")
    Call<com.example.assertlab.model.AnalysisResponse> analyzeAsset(@retrofit2.http.Part okhttp3.MultipartBody.Part image);
}
