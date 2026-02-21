// DOM 元素获取
const lengthInput = document.getElementById('length');
const heightInput = document.getElementById('height');
const widthInput = document.getElementById('width');
const unitPriceInput = document.getElementById('unitPrice');
const calculateBtn = document.getElementById('calculateBtn');
const clearBtn = document.getElementById('clearBtn');

// 柱子管理元素
const addColumnBtn = document.getElementById('addColumnBtn');
const columnsList = document.getElementById('columnsList');
const columnsTotalVolumeSpan = document.getElementById('columnsTotalVolume');

// 门洞管理元素
const addDoorBtn = document.getElementById('addDoorBtn');
const doorsList = document.getElementById('doorsList');
const doorsTotalVolumeSpan = document.getElementById('doorsTotalVolume');

// 结果显示元素
const totalVolumeSpan = document.getElementById('totalVolume');
const doorDeductionSpan = document.getElementById('doorDeduction');
const columnDeductionSpan = document.getElementById('columnDeduction');
const finalVolumeSpan = document.getElementById('finalVolume');
const totalPriceSpan = document.getElementById('totalPrice');
const formulaDisplay = document.getElementById('formulaDisplay');
const columnsBreakdown = document.getElementById('columnsBreakdown');
const columnsDetailResult = document.getElementById('columnsDetailResult');
const doorsBreakdown = document.getElementById('doorsBreakdown');
const doorsDetailResult = document.getElementById('doorsDetailResult');

// 计算器类
class WallCalculator {
    constructor() {
        this.columns = []; // 存储所有柱子数据
        this.doors = []; // 存储所有门洞数据
        this.columnIdCounter = 0; // 柱子ID计数器
        this.doorIdCounter = 0; // 门洞ID计数器
        this.setupEventListeners();
        this.initializeDisplay();
    }

    // 设置事件监听器
    setupEventListeners() {
        // 计算按钮点击事件
        calculateBtn.addEventListener('click', () => this.performCalculation());
        
        // 清空按钮点击事件
        clearBtn.addEventListener('click', () => this.clearAllInputs());
        
        // 添加柱子按钮事件
        addColumnBtn.addEventListener('click', () => this.addColumn());
        
        // 添加门洞按钮事件
        addDoorBtn.addEventListener('click', () => this.addDoor());
        
        // 输入框实时验证
        const inputs = [lengthInput, heightInput, widthInput, unitPriceInput];
        inputs.forEach(input => {
            input.addEventListener('input', () => this.validateInput(input));
            input.addEventListener('blur', () => this.validateInput(input));
        });

        // 回车键触发计算
        document.addEventListener('keypress', (e) => {
            if (e.key === 'Enter') {
                this.performCalculation();
            }
        });
    }

    // 初始化显示
    initializeDisplay() {
        this.updateResultDisplay(0, 0, 0, 0, 0);
        this.updateFormulaDisplay();
        this.updateColumnsTotalVolume();
        this.updateColumnsBreakdown();
        this.updateDoorsTotalVolume();
        this.updateDoorsBreakdown();
    }

    // 添加柱子
    addColumn() {
        const columnId = ++this.columnIdCounter;
        const column = {
            id: columnId,
            name: `柱子 ${columnId}`,
            volume: 0
        };

        this.columns.push(column);
        this.renderColumn(column);
        this.updateColumnsTotalVolume();
    }

    // 渲染柱子界面
    renderColumn(column) {
        const columnElement = document.createElement('div');
        columnElement.className = 'column-item';
        columnElement.dataset.columnId = column.id;
        
        columnElement.innerHTML = `
            <div class="column-item-header">
                <div class="column-title">${column.name}</div>
                <div class="column-volume" id="column-volume-${column.id}">${column.volume.toFixed(3)} m³</div>
                <button type="button" class="remove-column-btn" onclick="calculator.removeColumn(${column.id})">×</button>
            </div>
            <div class="column-inputs">
                <div class="column-input-group">
                    <label>柱子体积</label>
                    <input type="number" id="column-volume-input-${column.id}" step="0.001" min="0" placeholder="请输入体积">
                    <span class="unit">m³</span>
                </div>
            </div>
        `;

        columnsList.appendChild(columnElement);

        // 为新柱子的输入框添加事件监听器
        const volumeInput = document.getElementById(`column-volume-input-${column.id}`);

        volumeInput.addEventListener('input', () => this.updateColumnVolume(column.id));
        volumeInput.addEventListener('blur', () => this.validateInput(volumeInput));

        // 添加动画效果
        setTimeout(() => {
            columnElement.style.opacity = '1';
            columnElement.style.transform = 'translateY(0)';
        }, 100);
    }

    // 移除柱子
    removeColumn(columnId) {
        // 从数组中移除
        this.columns = this.columns.filter(column => column.id !== columnId);
        
        // 从DOM中移除
        const columnElement = document.querySelector(`[data-column-id="${columnId}"]`);
        if (columnElement) {
            columnElement.style.transform = 'translateX(100%)';
            columnElement.style.opacity = '0';
            setTimeout(() => {
                if (columnElement.parentNode) {
                    columnElement.parentNode.removeChild(columnElement);
                }
            }, 300);
        }
        
        // 更新总体积显示
        this.updateColumnsTotalVolume();
        this.updateColumnsBreakdown();
    }

    // 更新单个柱子的体积
    updateColumnVolume(columnId) {
        const column = this.columns.find(col => col.id === columnId);
        if (!column) return;

        const volumeInput = document.getElementById(`column-volume-input-${columnId}`);
        const volumeDisplay = document.getElementById(`column-volume-${columnId}`);

        // 获取输入的体积值
        const inputVolume = parseFloat(volumeInput.value) || 0;

        // 更新柱子数据
        column.volume = this.roundToDecimals(inputVolume, 3);

        // 更新显示
        volumeDisplay.textContent = `${column.volume.toFixed(3)} m³`;

        // 更新总体积
        this.updateColumnsTotalVolume();
    }

    // 更新柱子总体积
    updateColumnsTotalVolume() {
        const totalVolume = this.columns.reduce((sum, column) => sum + column.volume, 0);
        columnsTotalVolumeSpan.textContent = `${totalVolume.toFixed(3)} m³`;
    }

    // 添加门洞
    addDoor() {
        const doorId = ++this.doorIdCounter;
        const door = {
            id: doorId,
            name: `门洞 ${doorId}`,
            length: 0,
            width: 0,
            height: 0,
            volume: 0
        };

        this.doors.push(door);
        this.renderDoor(door);
        this.updateDoorsTotalVolume();
    }

    // 渲染门洞界面
    renderDoor(door) {
        const doorElement = document.createElement('div');
        doorElement.className = 'door-item';
        doorElement.dataset.doorId = door.id;
        
        doorElement.innerHTML = `
            <div class="door-item-header">
                <div class="door-title">${door.name}</div>
                <div class="door-volume" id="door-volume-${door.id}">${door.volume.toFixed(3)} m³</div>
                <button type="button" class="remove-door-btn" onclick="calculator.removeDoor(${door.id})">×</button>
            </div>
            <div class="door-inputs">
                <div class="door-input-group">
                    <label>门洞长度</label>
                    <input type="number" id="door-length-${door.id}" step="0.01" min="0" placeholder="请输入长度">
                    <span class="unit">m</span>
                </div>
                <div class="door-input-group">
                    <label>门洞宽度</label>
                    <input type="number" id="door-width-${door.id}" step="0.01" min="0" placeholder="请输入宽度">
                    <span class="unit">m</span>
                </div>
                <div class="door-input-group">
                    <label>门洞高度</label>
                    <input type="number" id="door-height-${door.id}" step="0.01" min="0" placeholder="请输入高度">
                    <span class="unit">m</span>
                </div>
            </div>
        `;

        doorsList.appendChild(doorElement);

        // 为新门洞的输入框添加事件监听器
        const lengthInput = document.getElementById(`door-length-${door.id}`);
        const widthInput = document.getElementById(`door-width-${door.id}`);
        const heightInput = document.getElementById(`door-height-${door.id}`);

        [lengthInput, widthInput, heightInput].forEach(input => {
            input.addEventListener('input', () => this.updateDoorVolume(door.id));
            input.addEventListener('blur', () => this.validateInput(input));
        });

        // 添加动画效果
        setTimeout(() => {
            doorElement.style.opacity = '1';
            doorElement.style.transform = 'translateY(0)';
        }, 100);
    }

    // 移除门洞
    removeDoor(doorId) {
        // 从数组中移除
        this.doors = this.doors.filter(door => door.id !== doorId);
        
        // 从DOM中移除
        const doorElement = document.querySelector(`[data-door-id="${doorId}"]`);
        if (doorElement) {
            doorElement.style.transform = 'translateX(100%)';
            doorElement.style.opacity = '0';
            setTimeout(() => {
                if (doorElement.parentNode) {
                    doorElement.parentNode.removeChild(doorElement);
                }
            }, 300);
        }
        
        // 更新总体积显示
        this.updateDoorsTotalVolume();
        this.updateDoorsBreakdown();
    }

    // 更新单个门洞的体积
    updateDoorVolume(doorId) {
        const door = this.doors.find(d => d.id === doorId);
        if (!door) return;

        const lengthInput = document.getElementById(`door-length-${doorId}`);
        const widthInput = document.getElementById(`door-width-${doorId}`);
        const heightInput = document.getElementById(`door-height-${doorId}`);
        const volumeDisplay = document.getElementById(`door-volume-${doorId}`);

        // 获取输入值
        const length = parseFloat(lengthInput.value) || 0;
        const width = parseFloat(widthInput.value) || 0;
        const height = parseFloat(heightInput.value) || 0;

        // 计算门洞体积 = 门洞长 × 门洞宽 × 门洞高
        const volume = length * width * height;

        // 更新门洞数据
        door.length = length;
        door.width = width;
        door.height = height;
        door.volume = this.roundToDecimals(volume, 3);

        // 更新显示
        volumeDisplay.textContent = `${door.volume.toFixed(3)} m³`;

        // 更新总体积
        this.updateDoorsTotalVolume();
    }

    // 更新门洞总体积
    updateDoorsTotalVolume() {
        const totalVolume = this.doors.reduce((sum, door) => sum + door.volume, 0);
        doorsTotalVolumeSpan.textContent = `${totalVolume.toFixed(3)} m³`;
    }

    // 更新门洞详情显示
    updateDoorsBreakdown() {
        if (this.doors.length === 0) {
            doorsDetailResult.style.display = 'none';
            return;
        }

        doorsDetailResult.style.display = 'flex';
        
        let breakdownHtml = '';
        this.doors.forEach(door => {
            if (door.volume > 0) {
                breakdownHtml += `
                    <div class="door-result-item">
                        <span class="door-result-name">${door.name} (${door.length}×${door.width}×${door.height})</span>
                        <span class="door-result-volume">${door.volume.toFixed(3)} m³</span>
                    </div>
                `;
            }
        });

        if (breakdownHtml === '') {
            breakdownHtml = '<div class="door-result-item"><span class="door-result-name">暂无有效门洞数据</span></div>';
        }

        doorsBreakdown.innerHTML = breakdownHtml;
    }

    // 输入验证
    validateInput(input) {
        const value = parseFloat(input.value);
        
        // 移除之前的错误样式
        input.classList.remove('input-error');
        
        // 检查是否为有效数字
        if (input.value !== '' && (isNaN(value) || value < 0)) {
            input.classList.add('input-error');
            return false;
        }
        
        return true;
    }

    // 获取输入值
    getInputValues() {
        const columnsTotalVolume = this.columns.reduce((sum, column) => sum + column.volume, 0);
        const doorsTotalVolume = this.doors.reduce((sum, door) => sum + door.volume, 0);
        
        return {
            length: parseFloat(lengthInput.value) || 0,
            height: parseFloat(heightInput.value) || 0,
            width: parseFloat(widthInput.value) || 0,
            columnVolume: columnsTotalVolume,
            doorVolume: doorsTotalVolume,
            unitPrice: parseFloat(unitPriceInput.value) || 0,
            columnsCount: this.columns.length,
            doorsCount: this.doors.length
        };
    }

    // 验证必需参数
    validateRequiredInputs(values) {
        const errors = [];
        
        if (values.length <= 0) {
            errors.push('墙体长度');
            lengthInput.classList.add('input-error');
        }
        if (values.height <= 0) {
            errors.push('墙体高度');
            heightInput.classList.add('input-error');
        }
        if (values.width <= 0) {
            errors.push('墙体厚度');
            widthInput.classList.add('input-error');
        }
        
        if (errors.length > 0) {
            this.showError(`请正确输入：${errors.join('、')}`);
            return false;
        }
        
        return true;
    }

    // 执行计算
    performCalculation() {
        try {
            // 添加计算中状态
            document.body.classList.add('calculating');
            
            // 清除之前的错误状态
            this.clearErrorStates();
            
            // 获取输入值
            const values = this.getInputValues();
            
            // 验证必需输入
            if (!this.validateRequiredInputs(values)) {
                return;
            }
            
            // 执行计算逻辑
            const results = this.calculateWallVolume(values);
            
            // 更新显示
            this.updateResultDisplay(
                results.totalVolume,
                results.doorDeduction,
                results.columnDeduction,
                results.finalVolume,
                results.totalPrice
            );
            
            this.updateFormulaDisplay(values, results);
            this.updateColumnsBreakdown();
            this.updateDoorsBreakdown();
            
            // 添加结果高亮动画
            this.highlightResults();
            
            // 显示成功提示
            this.showSuccess();
            
        } catch (error) {
            console.error('计算过程中出现错误:', error);
            this.showError('计算过程中出现错误，请检查输入数据');
        } finally {
            // 移除计算中状态
            document.body.classList.remove('calculating');
        }
    }

    // 墙体体积计算逻辑
    calculateWallVolume(values) {
        // 计算墙体总体积 = 长 × 高 × 宽
        const totalVolume = values.length * values.height * values.width;
        
        // 门洞扣减体积
        const doorDeduction = values.doorVolume;
        
        // 柱子扣减体积
        const columnDeduction = values.columnVolume;
        
        // 最终墙体体积 = 总体积 - 门洞体积 - 柱子体积
        const finalVolume = Math.max(0, totalVolume - doorDeduction - columnDeduction);
        
        // 总价格 = 最终体积 × 单价
        const totalPrice = finalVolume * values.unitPrice;
        
        return {
            totalVolume: this.roundToDecimals(totalVolume, 3),
            doorDeduction: this.roundToDecimals(doorDeduction, 3),
            columnDeduction: this.roundToDecimals(columnDeduction, 3),
            finalVolume: this.roundToDecimals(finalVolume, 3),
            totalPrice: this.roundToDecimals(totalPrice, 2)
        };
    }

    // 数值四舍五入
    roundToDecimals(num, decimals) {
        return Math.round(num * Math.pow(10, decimals)) / Math.pow(10, decimals);
    }

    // 更新结果显示
    updateResultDisplay(totalVolume, doorDeduction, columnDeduction, finalVolume, totalPrice) {
        totalVolumeSpan.textContent = `${totalVolume.toFixed(3)} m³`;
        doorDeductionSpan.textContent = `${doorDeduction.toFixed(3)} m³`;
        columnDeductionSpan.textContent = `${columnDeduction.toFixed(3)} m³`;
        finalVolumeSpan.textContent = `${finalVolume.toFixed(3)} m³`;
        totalPriceSpan.textContent = `¥ ${totalPrice.toLocaleString('zh-CN', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;
    }

    // 更新柱子详情显示
    updateColumnsBreakdown() {
        if (this.columns.length === 0) {
            columnsDetailResult.style.display = 'none';
            return;
        }

        columnsDetailResult.style.display = 'flex';
        
        let breakdownHtml = '';
        this.columns.forEach(column => {
            if (column.volume > 0) {
                breakdownHtml += `
                    <div class="column-result-item">
                        <span class="column-result-name">${column.name}</span>
                        <span class="column-result-volume">${column.volume.toFixed(3)} m³</span>
                    </div>
                `;
            }
        });

        if (breakdownHtml === '') {
            breakdownHtml = '<div class="column-result-item"><span class="column-result-name">暂无有效柱子数据</span></div>';
        }

        columnsBreakdown.innerHTML = breakdownHtml;
    }

    // 更新公式显示
    updateFormulaDisplay(values = null, results = null) {
        if (values && results) {
            let columnsDetail = '';
            if (this.columns.length > 0) {
                columnsDetail = '<p><strong>柱子详情：</strong></p>';
                this.columns.forEach(column => {
                    if (column.volume > 0) {
                        columnsDetail += `<p>${column.name}: ${column.volume.toFixed(3)} m³</p>`;
                    }
                });
                columnsDetail += `<p>柱子总体积: ${results.columnDeduction.toFixed(3)} m³</p>`;
            }

            let doorsDetail = '';
            if (this.doors.length > 0) {
                doorsDetail = '<p><strong>门洞详情：</strong></p>';
                this.doors.forEach(door => {
                    if (door.volume > 0) {
                        doorsDetail += `<p>${door.name}: ${door.length} × ${door.width} × ${door.height} = ${door.volume.toFixed(3)} m³</p>`;
                    }
                });
                doorsDetail += `<p>门洞总体积: ${results.doorDeduction.toFixed(3)} m³</p>`;
            }

            const formulaHtml = `
                <p><strong>具体计算过程：</strong></p>
                <p>墙体总体积 = ${values.length} × ${values.height} × ${values.width} = ${results.totalVolume.toFixed(3)} m³</p>
                ${doorsDetail}
                ${columnsDetail}
                <p>最终体积 = ${results.totalVolume.toFixed(3)} - ${results.doorDeduction.toFixed(3)} - ${results.columnDeduction.toFixed(3)} = ${results.finalVolume.toFixed(3)} m³</p>
                <p>总价格 = ${results.finalVolume.toFixed(3)} × ${values.unitPrice.toFixed(2)} = ¥ ${results.totalPrice.toFixed(2)}</p>
            `;
            formulaDisplay.innerHTML = formulaHtml;
        } else {
            formulaDisplay.innerHTML = `
                <p>墙体总体积 = 长 × 高 × 宽</p>
                <p>门洞体积 = 各门洞体积之和 (每个门洞: 长×宽×高)</p>
                <p>柱子体积 = 各柱子体积之和</p>
                <p>最终体积 = 总体积 - 门洞体积 - 柱子体积</p>
                <p>总价格 = 最终体积 × 单价</p>
            `;
        }
    }

    // 清空所有输入
    clearAllInputs() {
        const inputs = [lengthInput, heightInput, widthInput, unitPriceInput];
        inputs.forEach(input => {
            input.value = '';
            input.classList.remove('input-error');
        });
        
        // 清空所有柱子
        this.columns = [];
        columnsList.innerHTML = '';
        this.columnIdCounter = 0;
        
        // 清空所有门洞
        this.doors = [];
        doorsList.innerHTML = '';
        this.doorIdCounter = 0;
        
        this.initializeDisplay();
        this.showInfo('已清空所有数据，请重新输入');
    }

    // 清除错误状态
    clearErrorStates() {
        const inputs = document.querySelectorAll('input');
        inputs.forEach(input => input.classList.remove('input-error'));
    }

    // 结果高亮动画
    highlightResults() {
        const resultSection = document.querySelector('.result-section');
        resultSection.classList.add('result-highlight');
        setTimeout(() => {
            resultSection.classList.remove('result-highlight');
        }, 1500);
    }

    // 显示成功消息
    showSuccess() {
        this.showMessage('计算完成！', 'success');
    }

    // 显示错误消息
    showError(message) {
        this.showMessage(message, 'error');
    }

    // 显示信息消息
    showInfo(message) {
        this.showMessage(message, 'info');
    }

    // 显示消息（简单的通知实现）
    showMessage(message, type) {
        // 移除现有的消息
        const existingMessage = document.querySelector('.message-toast');
        if (existingMessage) {
            existingMessage.remove();
        }

        // 创建消息元素
        const messageElement = document.createElement('div');
        messageElement.className = `message-toast ${type}`;
        messageElement.textContent = message;
        
        // 添加样式
        messageElement.style.cssText = `
            position: fixed;
            top: 20px;
            right: 20px;
            padding: 15px 20px;
            border-radius: 8px;
            color: white;
            font-weight: 500;
            z-index: 1000;
            transform: translateX(100%);
            transition: transform 0.3s ease;
            box-shadow: 0 4px 12px rgba(0,0,0,0.15);
        `;

        // 根据类型设置背景色
        switch (type) {
            case 'success':
                messageElement.style.background = 'linear-gradient(135deg, #48bb78, #38a169)';
                break;
            case 'error':
                messageElement.style.background = 'linear-gradient(135deg, #f56565, #e53e3e)';
                break;
            case 'info':
                messageElement.style.background = 'linear-gradient(135deg, #4299e1, #3182ce)';
                break;
        }

        // 添加到页面
        document.body.appendChild(messageElement);

        // 动画显示
        setTimeout(() => {
            messageElement.style.transform = 'translateX(0)';
        }, 100);

        // 自动隐藏
        setTimeout(() => {
            messageElement.style.transform = 'translateX(100%)';
            setTimeout(() => {
                if (messageElement.parentNode) {
                    messageElement.parentNode.removeChild(messageElement);
                }
            }, 300);
        }, 3000);
    }
}

// 数据验证工具类
class InputValidator {
    static isValidNumber(value) {
        return !isNaN(value) && value !== '' && value >= 0;
    }

    static isPositiveNumber(value) {
        return this.isValidNumber(value) && value > 0;
    }

    static formatNumber(value, decimals = 2) {
        return parseFloat(value).toFixed(decimals);
    }
}

// 本地存储管理
class StorageManager {
    static saveInputs(data) {
        try {
            localStorage.setItem('wallCalculatorData', JSON.stringify(data));
        } catch (error) {
            console.error('保存数据失败:', error);
        }
    }

    static loadInputs() {
        try {
            const data = localStorage.getItem('wallCalculatorData');
            return data ? JSON.parse(data) : null;
        } catch (error) {
            console.error('加载数据失败:', error);
            return null;
        }
    }

    static clearInputs() {
        try {
            localStorage.removeItem('wallCalculatorData');
        } catch (error) {
            console.error('清除数据失败:', error);
        }
    }
}

// 页面加载完成后初始化
document.addEventListener('DOMContentLoaded', function() {
    // 初始化计算器
    window.calculator = new WallCalculator(); // 使用全局变量便于HTML访问
    
    // 加载保存的数据（可选功能）
    const savedData = StorageManager.loadInputs();
    if (savedData) {
        lengthInput.value = savedData.length || '';
        heightInput.value = savedData.height || '';
        widthInput.value = savedData.width || '';
        unitPriceInput.value = savedData.unitPrice || '';
        
        // 恢复柱子数据
        if (savedData.columns && Array.isArray(savedData.columns)) {
            savedData.columns.forEach(columnData => {
                calculator.addColumn();
                const lastColumn = calculator.columns[calculator.columns.length - 1];
                
                document.getElementById(`column-volume-input-${lastColumn.id}`).value = columnData.volume || '';
                
                calculator.updateColumnVolume(lastColumn.id);
            });
        }

        // 恢复门洞数据
        if (savedData.doors && Array.isArray(savedData.doors)) {
            savedData.doors.forEach(doorData => {
                calculator.addDoor();
                const lastDoor = calculator.doors[calculator.doors.length - 1];
                
                document.getElementById(`door-length-${lastDoor.id}`).value = doorData.length || '';
                document.getElementById(`door-width-${lastDoor.id}`).value = doorData.width || '';
                document.getElementById(`door-height-${lastDoor.id}`).value = doorData.height || '';
                
                calculator.updateDoorVolume(lastDoor.id);
            });
        }
    }

    // 页面卸载时保存数据（可选功能）
    window.addEventListener('beforeunload', function() {
        const data = {
            length: lengthInput.value,
            height: heightInput.value,
            width: widthInput.value,
            unitPrice: unitPriceInput.value,
            columns: calculator.columns.map(column => ({
                volume: column.volume
            })),
            doors: calculator.doors.map(door => ({
                length: door.length,
                width: door.width,
                height: door.height
            }))
        };
        StorageManager.saveInputs(data);
    });

    console.log('墙体工程量计算器初始化完成 - 已支持多柱子和门洞管理');
});