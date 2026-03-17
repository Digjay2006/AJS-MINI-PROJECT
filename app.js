var app = angular.module("budgetApp", []);

app.controller("budgetController", function($scope){

$scope.expenses = [];

$scope.userName = $scope.userName || '';

$scope.addExpense = function(){

if($scope.expenseName && $scope.expenseAmount){

$scope.expenses.push({
name:$scope.expenseName,
amount:parseFloat($scope.expenseAmount)
});

$scope.expenseName="";
$scope.expenseAmount="";

}

};

$scope.deleteExpense = function(index){
$scope.expenses.splice(index,1);
};

$scope.totalExpense = function(){

var total=0;

angular.forEach($scope.expenses,function(e){
total += e.amount;
});

return total;

};

$scope.remaining = function(){

var income = $scope.incomeAmount || 0;

return income - $scope.totalExpense();

};

$scope.downloadPDF = function(){

	const { jsPDF } = window.jspdf;
	var doc = new jsPDF({ unit: 'pt', format: 'a4' });
	var pageWidth = doc.internal.pageSize.getWidth();
	var pageHeight = doc.internal.pageSize.getHeight();

	doc.setFillColor(79, 70, 229);
	doc.rect(0, 0, pageWidth, 72, 'F');
	doc.setFontSize(18);
	doc.setTextColor(255, 255, 255);
	doc.text('Monthly Budget Report', 40, 40);
	doc.setFontSize(10);
	doc.text('Generated: ' + new Date().toLocaleString(), pageWidth - 40, 36, { align: 'right' });
	var userLabel = ($scope.userName && $scope.userName.trim()) ? $scope.userName.trim() : '—';
	doc.setFontSize(11);
	doc.text('Prepared for: ' + userLabel, pageWidth - 40, 52, { align: 'right' });

	var y = 100;
	doc.setFillColor(245, 248, 255);
	doc.rect(36, y - 12, pageWidth - 72, 64, 'F');
	doc.setTextColor(15, 23, 42);
	doc.setFontSize(12);
	var incomeVal = Number($scope.incomeAmount) || 0;
	function fmt(n){ return Number(n).toLocaleString('en-IN', {minimumFractionDigits:2, maximumFractionDigits:2}); }
	doc.text('Prepared for: ' + userLabel, 48, y - 6);
	doc.text('Monthly Income (INR): ' + fmt(incomeVal), 48, y + 6);
	doc.text('Total Expense (INR): ' + fmt($scope.totalExpense()), 48, y + 26);
	doc.text('Remaining Balance (INR): ' + fmt($scope.remaining()), 48, y + 46);

	y += 80;
	var tableX = 36;
	var tableW = pageWidth - 72;
	var rowH = 20;
	doc.setFillColor(238, 242, 255);
	doc.rect(tableX, y - 6, tableW, rowH, 'F');
	doc.setFontSize(11);
	doc.setTextColor(55, 65, 81);
	doc.text('Item', tableX + 8, y + 8);
	doc.text('Amount (INR)', tableX + tableW - 8, y + 8, { align: 'right' });

	y += rowH + 4;
	var maxY = pageHeight - 80;
	angular.forEach($scope.expenses, function (e, idx) {
		if (y + rowH > maxY) {
			doc.addPage();
			y = 48;
		}

		if (idx % 2 === 0) {
			doc.setFillColor(250, 250, 255);
			doc.rect(tableX, y - 6, tableW, rowH, 'F');
		}

		doc.setTextColor(23, 23, 23);
		doc.text(String(e.name || '-'), tableX + 8, y + 8);
		var amt = Number(e.amount) || 0;
		doc.text(fmt(amt), tableX + tableW - 8, y + 8, { align: 'right' });
		y += rowH + 4;
	});

	if (y + 60 > maxY) {
		doc.addPage();
		y = 48;
	}
	doc.setFillColor(245, 248, 255);
	doc.rect(tableX, y, tableW, 48, 'F');
	doc.setFontSize(12);
	doc.setTextColor(15, 23, 42);
	doc.text('Total Expense:', tableX + 8, y + 18);
	doc.text(fmt($scope.totalExpense()), tableX + tableW - 8, y + 18, { align: 'right' });
	doc.setFontSize(13);
	doc.setTextColor(79, 70, 229);
	doc.text('Remaining Balance:', tableX + 8, y + 36);
	doc.text(fmt($scope.remaining()), tableX + tableW - 8, y + 36, { align: 'right' });

	doc.save('budget-report.pdf');

};

});