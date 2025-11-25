/**
 * Excel Service for enhanced data interaction and context extraction
 */

export interface ExcelContextData {
  workbook: {
    name: string;
    worksheets: string[];
  };
  activeWorksheet: {
    name: string;
    range: string;
    data: any[][];
    formulas: string[][];
  };
  selectedRange: {
    address: string;
    values: any[][];
    formulas: string[][];
    rowCount: number;
    columnCount: number;
  };
  charts: Array<{
    name: string;
    type: string;
    dataSource: string;
  }>;
}

export class ExcelService {
  /**
   * Extract comprehensive context from current Excel state
   */
  async getExcelContext(): Promise<ExcelContextData | null> {
    try {
      return await Excel.run(async (context) => {
        const workbook = context.workbook;
        const worksheets = workbook.worksheets;
        const activeWorksheet = workbook.worksheets.getActiveWorksheet();
        const selectedRange = workbook.getSelectedRange();

        // Load all required properties
        workbook.load(['name']);
        worksheets.load(['items/name']);
        activeWorksheet.load(['name']);
        selectedRange.load(['address', 'values', 'formulas', 'rowCount', 'columnCount']);

        // Get charts if available
        const charts = activeWorksheet.charts;
        charts.load(['items/name', 'items/chartType']);

        await context.sync();

        // Get active worksheet data (limited to avoid memory issues)
        const usedRange = activeWorksheet.getUsedRange();
        usedRange.load(['values', 'formulas']);
        await context.sync();

        const contextData: ExcelContextData = {
          workbook: {
            name: workbook.name,
            worksheets: worksheets.items.map(ws => ws.name)
          },
          activeWorksheet: {
            name: activeWorksheet.name,
            range: usedRange.address,
            data: usedRange.values,
            formulas: usedRange.formulas
          },
          selectedRange: {
            address: selectedRange.address,
            values: selectedRange.values,
            formulas: selectedRange.formulas,
            rowCount: selectedRange.rowCount,
            columnCount: selectedRange.columnCount
          },
          charts: charts.items.map(chart => ({
            name: chart.name,
            type: chart.chartType.toString(),
            dataSource: 'N/A' // Would need additional API calls to get data source
          }))
        };

        return contextData;
      });
    } catch (error) {
      console.error('Failed to extract Excel context:', error);
      return null;
    }
  }

  /**
   * Insert data into Excel at specified range
   */
  async insertData(rangeAddress: string, data: any[][]): Promise<boolean> {
    try {
      await Excel.run(async (context) => {
        const sheet = context.workbook.worksheets.getActiveWorksheet();
        const range = sheet.getRange(rangeAddress);
        range.values = data;
        await context.sync();
      });
      return true;
    } catch (error) {
      console.error('Failed to insert data:', error);
      return false;
    }
  }

  /**
   * Create a chart based on selected data
   */
  async createChart(chartType: Excel.ChartType, dataRange: string): Promise<boolean> {
    try {
      await Excel.run(async (context) => {
        const sheet = context.workbook.worksheets.getActiveWorksheet();
        const range = sheet.getRange(dataRange);

        const chart = sheet.charts.add(chartType, range, 'Auto');
        chart.title.text = `${chartType} Chart`;

        await context.sync();
      });
      return true;
    } catch (error) {
      console.error('Failed to create chart:', error);
      return false;
    }
  }

  /**
   * Apply formatting to a range
   */
  async formatRange(rangeAddress: string, formatting: any): Promise<boolean> {
    try {
      await Excel.run(async (context) => {
        const sheet = context.workbook.worksheets.getActiveWorksheet();
        const range = sheet.getRange(rangeAddress);

        if (formatting.font) {
          range.format.font.load(['name', 'size', 'bold', 'italic', 'color']);
          await context.sync();

          Object.assign(range.format.font, formatting.font);
        }

        if (formatting.fill) {
          range.format.fill.color = formatting.fill.color;
        }

        if (formatting.borders) {
          range.format.borders.getItem('EdgeTop').style = 'Continuous';
          range.format.borders.getItem('EdgeBottom').style = 'Continuous';
          range.format.borders.getItem('EdgeLeft').style = 'Continuous';
          range.format.borders.getItem('EdgeRight').style = 'Continuous';
        }

        await context.sync();
      });
      return true;
    } catch (error) {
      console.error('Failed to format range:', error);
      return false;
    }
  }
}