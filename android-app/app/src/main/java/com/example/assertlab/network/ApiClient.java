package com.example.assertlab.network;

import java.util.concurrent.TimeUnit;

import okhttp3.OkHttpClient;
import okhttp3.logging.HttpLoggingInterceptor;
import retrofit2.Retrofit;
import retrofit2.converter.gson.GsonConverterFactory;

public class ApiClient {
    // 10.92.56.44 is the custom IP provided by user
    private static final String BASE_URL = "http://10.217.194.44:8000/";
    private static Retrofit retrofit = null;

    public static Retrofit getClient() {
        if (retrofit == null) {
            // Create a logging interceptor
            HttpLoggingInterceptor logging = new HttpLoggingInterceptor();
            // Set your desired log level
            logging.setLevel(HttpLoggingInterceptor.Level.BODY);

            // Create OkHttpClient and add the interceptor
            OkHttpClient.Builder httpClient = new OkHttpClient.Builder();
            httpClient.addInterceptor(logging);
            httpClient.connectTimeout(30, TimeUnit.SECONDS); // Connection timeout
            httpClient.readTimeout(30, TimeUnit.SECONDS);    // Read timeout
            httpClient.writeTimeout(30, TimeUnit.SECONDS);   // Write timeout

            retrofit = new Retrofit.Builder()
                    .baseUrl(BASE_URL)
                    .addConverterFactory(GsonConverterFactory.create())
                    .client(httpClient.build()) // Add the client to Retrofit
                    .build();
        }
        return retrofit;
    }
}
