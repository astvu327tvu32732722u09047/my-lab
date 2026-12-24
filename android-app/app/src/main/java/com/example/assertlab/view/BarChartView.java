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

import com.example.assertlab.model.SystemReportsResponse;

import java.util.ArrayList;
import java.util.List;

public class BarChartView extends View {

    private List<SystemReportsResponse.MonthGrowth> mData = new ArrayList<>();
    private float animationProgress = 0f;

    private Paint gridPaint;
    private Paint textPaint;
    private Paint barPaint;

    private float paddingLeft;
    private float paddingRight;
    private float paddingTop;
    private float paddingBottom;

    public BarChartView(Context context) {
        super(context);
        init();
    }

    public BarChartView(Context context, @Nullable AttributeSet attrs) {
        super(context, attrs);
        init();
    }

    public BarChartView(Context context, @Nullable AttributeSet attrs, int defStyleAttr) {
        super(context, attrs, defStyleAttr);
        init();
    }

    private void init() {
        setLayerType(LAYER_TYPE_SOFTWARE, null); // Ensure DashPathEffect renders correctly

        gridPaint = new Paint(Paint.ANTI_ALIAS_FLAG);
        gridPaint.setColor(Color.parseColor("#E2E8F0")); // Sleek grid lines
        gridPaint.setStrokeWidth(dpToPx(1f));
        gridPaint.setStyle(Paint.Style.STROKE);
        gridPaint.setPathEffect(new android.graphics.DashPathEffect(new float[]{dpToPx(4f), dpToPx(4f)}, 0f));

        textPaint = new Paint(Paint.ANTI_ALIAS_FLAG);
        textPaint.setColor(Color.parseColor("#94A3B8")); // Muted gray text
        textPaint.setTextSize(dpToPx(11f));
        textPaint.setTextAlign(Paint.Align.RIGHT);

        barPaint = new Paint(Paint.ANTI_ALIAS_FLAG);
        barPaint.setColor(Color.parseColor("#7C4DFF")); // Premium purple bar color
        barPaint.setStyle(Paint.Style.FILL);

        paddingLeft = dpToPx(40f);
        paddingRight = dpToPx(16f);
        paddingTop = dpToPx(16f);
        paddingBottom = dpToPx(24f);

        // Prepopulate with mock data so it looks beautiful instantly
        List<SystemReportsResponse.MonthGrowth> mock = new ArrayList<>();
        String[] months = {"Jan", "Feb", "Mar", "Apr", "May", "Jun"};
        int[] counts = {250, 380, 500, 650, 780, 1000};
        for (int i = 0; i < months.length; i++) {
            SystemReportsResponse.MonthGrowth item = new SystemReportsResponse.MonthGrowth();
            item.setMonth(months[i]);
            item.setCount(counts[i]);
            mock.add(item);
        }
        setData(mock);
    }

    public void setData(List<SystemReportsResponse.MonthGrowth> data) {
        if (data == null || data.isEmpty()) return;
        this.mData = data;

        ValueAnimator animator = ValueAnimator.ofFloat(0f, 1f);
        animator.setDuration(1000); // Smooth 1-second animation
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

        float contentWidth = width - paddingLeft - paddingRight;
        float contentHeight = height - paddingTop - paddingBottom;

        // Draw horizontal grid lines and Y-axis text
        int[] gridValues = {0, 250, 500, 750, 1000};
        int maxVal = 1000;
        
        // Find max in dataset if it exceeds 1000
        for (SystemReportsResponse.MonthGrowth d : mData) {
            if (d.getCount() > maxVal) {
                maxVal = ((d.getCount() + 249) / 250) * 250; // Round to next multiple of 250
            }
        }
        
        if (maxVal > 1000) {
            // scale the grid values
            gridValues = new int[]{0, maxVal / 4, maxVal / 2, (maxVal * 3) / 4, maxVal};
        }

        for (int val : gridValues) {
            float y = paddingTop + contentHeight - (contentHeight * val / maxVal);
            // Draw grid line
            canvas.drawLine(paddingLeft, y, width - paddingRight, y, gridPaint);
            // Draw label
            canvas.drawText(String.valueOf(val), paddingLeft - dpToPx(8f), y + dpToPx(4f), textPaint);
        }

        if (mData == null || mData.isEmpty()) return;

        // Draw bars
        int count = mData.size();
        float barGap = dpToPx(16f);
        float totalGap = barGap * (count + 1);
        float barWidth = (contentWidth - totalGap) / count;

        textPaint.setTextAlign(Paint.Align.CENTER);
        float bottomY = paddingTop + contentHeight;
        float cornerRadius = dpToPx(6f);

        for (int i = 0; i < count; i++) {
            SystemReportsResponse.MonthGrowth item = mData.get(i);
            float value = item.getCount();
            
            float xLeft = paddingLeft + barGap + i * (barWidth + barGap);
            float xRight = xLeft + barWidth;
            
            float barHeight = contentHeight * (value / maxVal) * animationProgress;
            float yTop = bottomY - barHeight;

            if (barHeight > 0) {
                // Draw rounded rectangle
                RectF rect = new RectF(xLeft, yTop, xRight, bottomY);
                canvas.drawRoundRect(rect, cornerRadius, cornerRadius, barPaint);
                
                // Draw flat bottom by drawing a square rect over the lower half
                if (barHeight > cornerRadius) {
                    canvas.drawRect(xLeft, yTop + cornerRadius, xRight, bottomY, barPaint);
                }
            }

            // Draw month label at bottom
            canvas.drawText(item.getMonth(), (xLeft + xRight) / 2f, bottomY + dpToPx(16f), textPaint);
        }
    }

    private float dpToPx(float dp) {
        return dp * getResources().getDisplayMetrics().density;
    }
}
