package com.example.assertlab.view;

import android.animation.ValueAnimator;
import android.content.Context;
import android.graphics.Canvas;
import android.graphics.Color;
import android.graphics.Paint;
import android.graphics.RectF;
import android.util.AttributeSet;
import android.view.View;
import android.view.animation.DecelerateInterpolator;

import androidx.annotation.Nullable;

public class DonutChartView extends View {

    private int activePercent = 65;
    private int inactivePercent = 25;
    private int pendingPercent = 10;
    private String totalUsersText = "1,250";
    private float animationProgress = 0f;

    private Paint activePaint;
    private Paint inactivePaint;
    private Paint pendingPaint;
    private Paint textNumberPaint;
    private Paint textLabelPaint;

    private RectF arcBounds;
    private float strokeWidth;

    public DonutChartView(Context context) {
        super(context);
        init();
    }

    public DonutChartView(Context context, @Nullable AttributeSet attrs) {
        super(context, attrs);
        init();
    }

    public DonutChartView(Context context, @Nullable AttributeSet attrs, int defStyleAttr) {
        super(context, attrs, defStyleAttr);
        init();
    }

    private void init() {
        strokeWidth = dpToPx(28f);

        activePaint = new Paint(Paint.ANTI_ALIAS_FLAG);
        activePaint.setColor(Color.parseColor("#3B82F6")); // Blue (65%)
        activePaint.setStyle(Paint.Style.STROKE);
        activePaint.setStrokeWidth(strokeWidth);
        activePaint.setStrokeCap(Paint.Cap.BUTT); // Flat ends for clean visual division

        inactivePaint = new Paint(Paint.ANTI_ALIAS_FLAG);
        inactivePaint.setColor(Color.parseColor("#8B5CF6")); // Purple/Violet (25%)
        inactivePaint.setStyle(Paint.Style.STROKE);
        inactivePaint.setStrokeWidth(strokeWidth);
        inactivePaint.setStrokeCap(Paint.Cap.BUTT);

        pendingPaint = new Paint(Paint.ANTI_ALIAS_FLAG);
        pendingPaint.setColor(Color.parseColor("#10B981")); // Green (10%)
        pendingPaint.setStyle(Paint.Style.STROKE);
        pendingPaint.setStrokeWidth(strokeWidth);
        pendingPaint.setStrokeCap(Paint.Cap.BUTT);

        textNumberPaint = new Paint(Paint.ANTI_ALIAS_FLAG);
        textNumberPaint.setColor(Color.parseColor("#1E293B")); // Slate dark text
        textNumberPaint.setTextSize(dpToPx(24f));
        textNumberPaint.setTypeface(android.graphics.Typeface.create("sans-serif", android.graphics.Typeface.BOLD));
        textNumberPaint.setTextAlign(Paint.Align.CENTER);

        textLabelPaint = new Paint(Paint.ANTI_ALIAS_FLAG);
        textLabelPaint.setColor(Color.parseColor("#64748B")); // Slate light text
        textLabelPaint.setTextSize(dpToPx(11f));
        textLabelPaint.setTypeface(android.graphics.Typeface.create("sans-serif", android.graphics.Typeface.NORMAL));
        textLabelPaint.setTextAlign(Paint.Align.CENTER);

        arcBounds = new RectF();

        // Animate on load
        setData(1250, 65, 25, 10);
    }

    public void setData(int totalUsers, int active, int inactive, int pending) {
        this.totalUsersText = String.format("%,d", totalUsers);
        this.activePercent = active;
        this.inactivePercent = inactive;
        this.pendingPercent = pending;

        ValueAnimator animator = ValueAnimator.ofFloat(0f, 1f);
        animator.setDuration(1000); // 1s animation
        animator.setInterpolator(new DecelerateInterpolator());
        animator.addUpdateListener(new ValueAnimator.AnimatorUpdateListener() {
            @Override
            public void onAnimationUpdate(ValueAnimator animation) {
                animationProgress = (float) animation.getAnimatedValue();
                invalidate();
            }
        });
        animator.start();
    }

    @Override
    protected void onDraw(Canvas canvas) {
        super.onDraw(canvas);

        int width = getWidth();
        int height = getHeight();

        // Keep it circular and centered
        float size = Math.min(width, height) - strokeWidth - dpToPx(16f);
        float left = (width - size) / 2f;
        float top = (height - size) / 2f;
        arcBounds.set(left, top, left + size, top + size);

        // Normalize sweeps. In total, sweeps must equal 360
        float sum = activePercent + inactivePercent + pendingPercent;
        if (sum == 0) sum = 1;

        float activeSweep = (activePercent / sum) * 360f * animationProgress;
        float pendingSweep = (pendingPercent / sum) * 360f * animationProgress;
        float inactiveSweep = (inactivePercent / sum) * 360f * animationProgress;

        // Draw start angle matching the layout in the image
        float startAngle = -150f;
        float gap = 4f * animationProgress;

        // 1. Draw Active segment (Blue)
        float activeDrawSweep = Math.max(0f, activeSweep - gap);
        canvas.drawArc(arcBounds, startAngle + gap / 2f, activeDrawSweep, false, activePaint);
        
        // 2. Draw Pending segment (Green)
        float pendingDrawSweep = Math.max(0f, pendingSweep - gap);
        canvas.drawArc(arcBounds, startAngle + activeSweep + gap / 2f, pendingDrawSweep, false, pendingPaint);

        // 3. Draw Inactive segment (Purple)
        float inactiveDrawSweep = Math.max(0f, inactiveSweep - gap);
        canvas.drawArc(arcBounds, startAngle + activeSweep + pendingSweep + gap / 2f, inactiveDrawSweep, false, inactivePaint);

        // Draw center text
        float cx = width / 2f;
        float cy = height / 2f;

        // Adjust vertical alignment to center the label and number perfectly
        canvas.drawText(totalUsersText, cx, cy - dpToPx(2f), textNumberPaint);
        canvas.drawText("Total Users", cx, cy + dpToPx(16f), textLabelPaint);
    }

    private float dpToPx(float dp) {
        return dp * getResources().getDisplayMetrics().density;
    }
}
