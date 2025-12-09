import { listQrCodes } from './qrCodeService';
import { listProducts } from './productsService';
import { getLevels } from './levelsService';

/**
 * Obtém estatísticas gerais dos QR codes
 * @returns {Promise<Object>}
 */
export const getQrCodeStats = async () => {
  try {
    const qrCodes = await listQrCodes();
    
    const total = qrCodes.length;
    const used = qrCodes.filter(qr => qr.used).length;
    const unused = total - used;
    const totalPoints = qrCodes.reduce((sum, qr) => sum + (qr.points || 0), 0);
    const usedPoints = qrCodes
      .filter(qr => qr.used)
      .reduce((sum, qr) => sum + (qr.points || 0), 0);
    const unusedPoints = totalPoints - usedPoints;
    
    // Estatísticas por modo
    const fixedMode = qrCodes.filter(qr => qr.mode === 'fixed').length;
    const perRealMode = qrCodes.filter(qr => qr.mode === 'per_real').length;
    
    return {
      total,
      used,
      unused,
      totalPoints,
      usedPoints,
      unusedPoints,
      fixedMode,
      perRealMode,
      usageRate: total > 0 ? ((used / total) * 100).toFixed(2) : 0
    };
  } catch (error) {
    console.error('Erro ao obter estatísticas de QR codes:', error);
    throw error;
  }
};

/**
 * Obtém dados de consumo por mês
 * @param {number} months - Número de meses para analisar (padrão: 12)
 * @returns {Promise<Array>}
 */
export const getMonthlyConsumption = async (months = 12) => {
  try {
    const qrCodes = await listQrCodes();
    const now = new Date();
    const monthlyData = [];
    
    // Inicializa os últimos N meses
    for (let i = months - 1; i >= 0; i--) {
      const date = new Date(now.getFullYear(), now.getMonth() - i, 1);
      const monthKey = `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}`;
      const monthName = date.toLocaleDateString('pt-BR', { month: 'short', year: 'numeric' });
      
      monthlyData.push({
        month: monthKey,
        monthName,
        generated: 0,
        used: 0,
        pointsGenerated: 0,
        pointsUsed: 0
      });
    }
    
    // Processa os QR codes
    qrCodes.forEach(qr => {
      if (qr.createdAt) {
        const qrDate = new Date(qr.createdAt);
        const monthKey = `${qrDate.getFullYear()}-${String(qrDate.getMonth() + 1).padStart(2, '0')}`;
        
        const monthData = monthlyData.find(m => m.month === monthKey);
        if (monthData) {
          monthData.generated++;
          monthData.pointsGenerated += qr.points || 0;
          
          if (qr.used) {
            monthData.used++;
            monthData.pointsUsed += qr.points || 0;
          }
        }
      }
    });
    
    return monthlyData;
  } catch (error) {
    console.error('Erro ao obter consumo mensal:', error);
    throw error;
  }
};

/**
 * Obtém dados de consumo por dia (últimos 30 dias)
 * @returns {Promise<Array>}
 */
export const getDailyConsumption = async () => {
  try {
    const qrCodes = await listQrCodes();
    const now = new Date();
    const dailyData = [];
    
    // Inicializa os últimos 30 dias
    for (let i = 29; i >= 0; i--) {
      const date = new Date(now);
      date.setDate(date.getDate() - i);
      date.setHours(0, 0, 0, 0);
      
      const dayKey = date.toISOString().split('T')[0];
      const dayName = date.toLocaleDateString('pt-BR', { day: '2-digit', month: 'short' });
      
      dailyData.push({
        day: dayKey,
        dayName,
        generated: 0,
        used: 0,
        pointsGenerated: 0,
        pointsUsed: 0
      });
    }
    
    // Processa os QR codes
    qrCodes.forEach(qr => {
      if (qr.createdAt) {
        const qrDate = new Date(qr.createdAt);
        qrDate.setHours(0, 0, 0, 0);
        const dayKey = qrDate.toISOString().split('T')[0];
        
        const dayData = dailyData.find(d => d.day === dayKey);
        if (dayData) {
          dayData.generated++;
          dayData.pointsGenerated += qr.points || 0;
          
          if (qr.used) {
            dayData.used++;
            dayData.pointsUsed += qr.points || 0;
          }
        }
      }
    });
    
    return dailyData;
  } catch (error) {
    console.error('Erro ao obter consumo diário:', error);
    throw error;
  }
};

/**
 * Obtém distribuição de pontos por faixa
 * @returns {Promise<Array>}
 */
export const getPointsDistribution = async () => {
  try {
    const qrCodes = await listQrCodes();
    const ranges = [
      { label: '0-50', min: 0, max: 50, count: 0 },
      { label: '51-100', min: 51, max: 100, count: 0 },
      { label: '101-200', min: 101, max: 200, count: 0 },
      { label: '201-500', min: 201, max: 500, count: 0 },
      { label: '500+', min: 501, max: Infinity, count: 0 }
    ];
    
    qrCodes.forEach(qr => {
      const points = qr.points || 0;
      const range = ranges.find(r => points >= r.min && points <= r.max);
      if (range) {
        range.count++;
      }
    });
    
    return ranges.filter(r => r.count > 0);
  } catch (error) {
    console.error('Erro ao obter distribuição de pontos:', error);
    throw error;
  }
};

/**
 * Obtém estatísticas de produtos
 * @returns {Promise<Object>}
 */
export const getProductStats = async () => {
  try {
    const products = await listProducts();
    
    const total = products.length;
    const available = products.filter(p => p.available).length;
    const unavailable = total - available;
    
    // Estatísticas por estilo
    const styles = {};
    products.forEach(product => {
      const style = product.style || 'Outro';
      if (!styles[style]) {
        styles[style] = 0;
      }
      styles[style]++;
    });
    
    return {
      total,
      available,
      unavailable,
      styles
    };
  } catch (error) {
    console.error('Erro ao obter estatísticas de produtos:', error);
    throw error;
  }
};

/**
 * Obtém relatório completo
 * @returns {Promise<Object>}
 */
export const getFullReport = async () => {
  try {
    const [
      qrStats,
      monthlyData,
      dailyData,
      pointsDistribution,
      productStats,
      levels
    ] = await Promise.all([
      getQrCodeStats(),
      getMonthlyConsumption(12),
      getDailyConsumption(),
      getPointsDistribution(),
      getProductStats(),
      getLevels()
    ]);
    
    return {
      qrStats,
      monthlyData,
      dailyData,
      pointsDistribution,
      productStats,
      levels,
      generatedAt: new Date().toISOString()
    };
  } catch (error) {
    console.error('Erro ao gerar relatório completo:', error);
    throw error;
  }
};

