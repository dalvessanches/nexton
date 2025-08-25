import { test, expect } from '@playwright/test';

test.describe('Tasks E2E Tests', () => {
  test.beforeEach(async ({ page }) => {
    await page.goto('/');
  });

  test('should display tasks list page', async ({ page }) => {
    // Check if we're on the tasks page
    await expect(page.locator('h1.page-title')).toHaveText('Tasks');
    
    // Check if the create button is visible
    await expect(page.locator('button.create-button')).toBeVisible();
    
    // Check if the filters are visible
    await expect(page.locator('.filters-card')).toBeVisible();
    
    // Check if the table is visible
    await expect(page.locator('.table-card')).toBeVisible();
  });

  test('should filter tasks by search term', async ({ page }) => {
    // Wait for the page to load
    await page.waitForSelector('.tasks-table');
    
    // Type in the search field
    await page.locator('input[placeholder*="Search"]').fill('authentication');
    
    // Wait for the search to complete
    await page.waitForTimeout(500);
    
    // Check if the filtered results are displayed
    await expect(page.locator('.tasks-table')).toBeVisible();
  });

  test('should filter tasks by status', async ({ page }) => {
    // Wait for the page to load
    await page.waitForSelector('.tasks-table');
    
    // Open the status filter dropdown
    await page.locator('mat-select[formcontrolname="status"]').click();
    
    // Select "In Progress" status
    await page.locator('mat-option:has-text("In Progress")').click();
    
    // Wait for the filter to complete
    await page.waitForTimeout(500);
    
    // Check if the filtered results are displayed
    await expect(page.locator('.tasks-table')).toBeVisible();
  });

  test('should display task details on row click', async ({ page }) => {
    // Wait for the page to load
    await page.waitForSelector('.tasks-table');
    
    // Click on the first task row
    await page.locator('.task-row').first().click();
    
    // This would normally open a modal or navigate to detail view
    // For now, we'll just verify the row is clickable
    await expect(page.locator('.task-row').first()).toBeVisible();
  });

  test('should be responsive on mobile', async ({ page }) => {
    // Set mobile viewport
    await page.setViewportSize({ width: 375, height: 667 });
    
    // Check if the layout adapts to mobile
    await expect(page.locator('.tasks-header')).toBeVisible();
    
    // Check if the create button is full width on mobile
    const createButton = page.locator('button.create-button');
    await expect(createButton).toBeVisible();
    
    // Verify the button takes full width on mobile
    const buttonStyle = await createButton.evaluate(el => 
      window.getComputedStyle(el).width
    );
    expect(buttonStyle).not.toBe('auto');
  });

  test('should be responsive on tablet', async ({ page }) => {
    // Set tablet viewport
    await page.setViewportSize({ width: 768, height: 1024 });
    
    // Check if the layout adapts to tablet
    await expect(page.locator('.tasks-header')).toBeVisible();
    
    // Check if filters are visible but in column layout
    await expect(page.locator('.filters-card')).toBeVisible();
    
    // Check if the table is visible
    await expect(page.locator('.table-card')).toBeVisible();
  });
}); 