export const formatCurrency = (amount) => {
  const num = Number(amount) || 0;
  return `₹${num.toFixed(2).replace(/\.00$/, '')}`;
};

export const formatCurrencyExact = (amount) => {
  const num = Number(amount) || 0;
  return `₹${num.toFixed(2)}`;
};

export const formatBillNumber = (num) => {
  if (!num) return '#000000';
  return `#${String(num).padStart(6, '0')}`;
};

export const formatDateTime = (dateStr) => {
  if (!dateStr) return '';
  const date = new Date(dateStr);
  if (isNaN(date.getTime())) return dateStr;
  
  const day = String(date.getDate()).padStart(2, '0');
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const year = date.getFullYear();
  
  let hours = date.getHours();
  const minutes = String(date.getMinutes()).padStart(2, '0');
  const ampm = hours >= 12 ? 'PM' : 'AM';
  hours = hours % 12 || 12;
  const strHours = String(hours).padStart(2, '0');
  
  return `${day}-${month}-${year}  ${strHours}:${minutes} ${ampm}`;
};

export const formatDateDisplay = (dateStr) => {
  if (!dateStr) return '';
  const [year, month, day] = dateStr.split('-');
  if (!year || !month || !day) return dateStr;
  const monthNames = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
  const mIndex = parseInt(month, 10) - 1;
  return `${day} ${monthNames[mIndex] || month} ${year}`;
};

export const formatLocalDate = (dateObj) => {
  const y = dateObj.getFullYear();
  const m = String(dateObj.getMonth() + 1).padStart(2, '0');
  const d = String(dateObj.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
};

export const getTodayDateString = () => {
  return formatLocalDate(new Date());
};

export const getYesterdayDateString = () => {
  const now = new Date();
  now.setDate(now.getDate() - 1);
  return formatLocalDate(now);
};

export const getDaysAgoDateString = (days) => {
  const now = new Date();
  now.setDate(now.getDate() - days);
  return formatLocalDate(now);
};
