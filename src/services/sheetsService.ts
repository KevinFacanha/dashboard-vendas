export interface SalesData {
  data: string;
  faturamentoDia: number;
  quantidadeVendas: number;
  ticketMedio: number;
  numeroVisitas: number;
  taxaConversao: number;
}

const SHEET_ID = '1SjuiiFnZJiJpglb3x5lDghGBE6wl6fw1Sbok6zBdnZM';

function parseMoneyValue(value: string): number {
  return parseFloat(value.replace('R$', '').replace(/\./g, '').replace(',', '.').trim());
}

function parsePercentValue(value: string): number {
  return parseFloat(value.replace('%', '').replace(',', '.').trim());
}

export async function fetchSalesData(): Promise<SalesData[]> {
  try {
    const url = `https://docs.google.com/spreadsheets/d/${SHEET_ID}/gviz/tq?tqx=out:json`;

    const response = await fetch(url);
    const text = await response.text();

    const jsonText = text.substring(47).slice(0, -2);
    const data = JSON.parse(jsonText);

    const rows = data.table.rows;

    const salesData: SalesData[] = rows.map((row: any): SalesData | null => {
      const cells = row.c;

      if (!cells[0]?.v) return null;

      const faturamentoValue = cells[1]?.v;
      const ticketMedioValue = cells[3]?.v;
      const taxaConversaoValue = cells[5]?.v;

      return {
        data: cells[0].v,
        faturamentoDia: typeof faturamentoValue === 'number' ? faturamentoValue : parseMoneyValue(String(faturamentoValue || '0')),
        quantidadeVendas: typeof cells[2]?.v === 'number' ? cells[2].v : parseInt(String(cells[2]?.v || '0')),
        ticketMedio: typeof ticketMedioValue === 'number' ? ticketMedioValue : parseMoneyValue(String(ticketMedioValue || '0')),
        numeroVisitas: typeof cells[4]?.v === 'number' ? cells[4].v : parseInt(String(cells[4]?.v || '0')),
        taxaConversao: typeof taxaConversaoValue === 'number' ? taxaConversaoValue : parsePercentValue(String(taxaConversaoValue || '0'))
      };
    }).filter((item: SalesData | null): item is SalesData => item !== null);

    console.log(`📊 Dados carregados: ${salesData.length} registros da planilha`);
    return salesData;
  } catch (error) {
    console.error('❌ Erro ao buscar dados da planilha:', error);
    return [];
  }
}
