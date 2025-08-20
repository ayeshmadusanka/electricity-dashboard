# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Project Overview

This is a Next.js electricity billing dashboard that visualizes electricity usage and cost data from an SQLite database. The data was originally imported from an Excel file containing electricity billing information for 22 different companies across 12 months.

## Development Commands

```bash
# Install dependencies
npm install

# Start development server
npm run dev

# Build for production
npm run build

# Start production server
npm start

# Run linting
npm run lint
```

## Architecture

### Database Layer
- **SQLite Database**: `electricity_billing.db` contains the main data
- **Database Interface**: `src/lib/database.ts` provides typed methods for data access
- **Schema**: Single table `electricity_bills` with columns: id, company_space, month, unit_kwh, amount, created_at

### API Layer
- **GET /api/bills**: Returns all electricity billing records
- **GET /api/stats**: Returns aggregated statistics (overall, monthly, company totals)
- **GET /api/company/[name]**: Returns bills for a specific company
- **GET /api/regression**: Returns cross-sectional regression analysis data (monthly & quarterly)

### Frontend Components
- **Sidebar**: Navigation component with mobile responsiveness
- **StatCard**: Displays key metrics with icons
- **MonthlyChart**: Bar chart for usage, line chart for costs by month
- **TopCompaniesChart**: Pie chart showing top 10 companies by total cost
- **CompanyTable**: Sortable table with all company statistics
- **Dashboard**: Main page combining all overview components
- **Analysis Page**: Cross-sectional regression analysis with scatter plots and statistics

### Pages & Navigation
- **/** (Dashboard): Overview with charts, stats, and company table
- **/analysis**: Regression analysis with monthly and quarterly views

### Key Dependencies
- **better-sqlite3**: SQLite database interface
- **recharts**: Chart library for data visualization
- **lucide-react**: Icon library
- **tailwindcss**: Styling framework

## Data Structure

The main data contains:
- 264 records (22 companies × 12 months)
- Company spaces (building/office locations)
- Monthly electricity usage in kWh
- Monthly billing amounts in USD
- Full year of billing data

## Regression Analysis Features

The application includes comprehensive cross-sectional regression analysis:

### Monthly Analysis
- Analyzes relationship between Unit_kWh and costs for each month
- Shows correlation coefficient, R-squared, slope, and intercept
- Interactive scatter plots with regression lines
- Company-by-company breakdown with cost per kWh

### Quarterly Analysis  
- Aggregates data by quarters (Q1-Q4)
- Same statistical measures as monthly analysis
- Useful for identifying seasonal patterns in energy efficiency

### Statistical Calculations
- **Correlation**: Measures linear relationship strength (-1 to 1)
- **R-squared**: Percentage of variance explained by the model
- **Slope**: Cost per additional kWh ($/kWh rate)
- **Intercept**: Fixed cost component

## Development Notes

- All charts are responsive and use Recharts library
- Currency formatting uses USD but can be easily changed
- Database queries are optimized with proper aggregations
- Components are fully typed with TypeScript interfaces
- All data fetching uses Next.js API routes with error handling
- Sidebar navigation works on both desktop and mobile
- Regression calculations use standard statistical formulas