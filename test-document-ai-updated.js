import { extractTextFromImageWithDocumentAI, parseWeightTextWithDocumentAI } from './src/lib/document-ai.ts';

async function testDocumentAI() {
  try {
    console.log('Testing Document AI with updated entity parsing...');
    
    // ใช้รูปภาพตัวอย่างที่มีอยู่
    const imagePath = './public/uploads/temp_1759283913870_comparison.jpg';
    
    console.log('Processing image:', imagePath);
    const result = await extractTextFromImageWithDocumentAI(imagePath);
    
    console.log('\n=== Document AI Result ===');
    console.log('Text length:', result.text.length);
    console.log('Confidence:', result.confidence);
    console.log('Entities count:', result.entities.length);
    console.log('Pages count:', result.pages.length);
    
    console.log('\n=== Entities Found ===');
    result.entities.forEach((entity, index) => {
      console.log(`${index + 1}. Type: ${entity.type}, Value: ${entity.value}, Confidence: ${entity.confidence}`);
    });
    
    console.log('\n=== Parsed Data ===');
    const parsedData = parseWeightTextWithDocumentAI(result.text, result.confidence, result.entities);
    
    console.log('Receipt Number:', parsedData.receiptNumber);
    console.log('License Plate:', parsedData.licensePlate);
    console.log('Date Time In:', parsedData.dateTimeIn);
    console.log('Date Time Out:', parsedData.dateTimeOut);
    console.log('Weight In:', parsedData.weightIn);
    console.log('Weight Out:', parsedData.weightOut);
    console.log('Net Weight:', parsedData.netWeight);
    console.log('Gross Weight:', parsedData.grossWeight);
    console.log('Tare Weight:', parsedData.tareWeight);
    console.log('Price:', parsedData.price);
    console.log('Total Amount:', parsedData.totalAmount);
    console.log('Balance:', parsedData.balance);
    console.log('Deduction:', parsedData.deductMoney);
    console.log('Pen:', parsedData.pen);
    console.log('Hak:', parsedData.hak);
    console.log('Remaining:', parsedData.remaining);
    console.log('Remaining Weight:', parsedData.remainingWeight);
    console.log('Deduct Weight:', parsedData.deductWeight);
    console.log('Price Per Kg:', parsedData.pricePerKg);
    console.log('Company Name:', parsedData.companyName);
    console.log('Customer Name:', parsedData.customerName);
    console.log('Customer Address:', parsedData.customerAddress);
    console.log('Vehicle Type:', parsedData.vehicleType);
    console.log('Driver Name:', parsedData.driverName);
    console.log('Product Name:', parsedData.productName);
    console.log('Product Type:', parsedData.productType);
    console.log('Payment Method:', parsedData.paymentMethod);
    console.log('Location:', parsedData.location);
    console.log('Operator:', parsedData.operator);
    console.log('Notes:', parsedData.notes);
    console.log('Confidence:', parsedData.confidence);
    
    console.log('\n=== Test Completed Successfully ===');
    
  } catch (error) {
    console.error('Test failed:', error);
  }
}

testDocumentAI();
