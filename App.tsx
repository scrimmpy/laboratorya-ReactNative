import React, {JSX, useState} from "react";
import {StyleSheet, Text, View,TouchableOpacity,ScrollView,Alert,KeyboardAvoidingView,Platform} from 'react-native';
import {MotionType,MotionInputs,CalculationHistory} from "./types";
import {motionConfigs} from "./motionConfig";
import {MotionButton} from "./components/MotionButton";
import {InputField} from "./components/InputField";
import {HistoryItem} from "./components/HistoryItem";

export default function App(){
  const [motionType, setMotionType] = React.useState<MotionType>('speed');
  const [inputs, setInputs] = React.useState<MotionInputs>({
    time:'',
    initialVelocity:'0',
    initialPosition:'0'
  });
  const [result, setResult] = useState<number|null>(null);
  const [history, setHistory] = React.useState<CalculationHistory[]>([]);

  // Функция расстояния S(t) = t³ - 3t² + 2
  const calculateDistance = (t: number): number => {
    return Math.pow(t, 3) - 3 * Math.pow(t, 2) + 2;
  };

  // Функция скорости V(t) = 3t² - 6t (производная от S(t))
  const calculateSpeed = (t: number): number => {
    return 3 * Math.pow(t, 2) - 6 * t;
  };

  // Функция ускорения a(t) = 6t - 6 (вторая производная от S(t))
  const calculateAcceleration = (t: number): number => {
    return 6 * t - 6;
  };

  const calculateMotion = (): void => {
    const config = motionConfigs[motionType];
    let calculatedResult = 0;
    let calculation = '';

    try {
      const timeValue = parseFloat(inputs.time);

      if (!inputs.time || isNaN(timeValue)) {
        throw new Error("Введите корректное время t");
      }

      switch (motionType) {
        case 'speed':
          calculatedResult = calculateSpeed(timeValue);
          calculation = `V(${inputs.time}) = 3×${inputs.time}² - 6×${inputs.time}`;
          break;

        case 'acceleration':
          calculatedResult = calculateAcceleration(timeValue);
          calculation = `a(${inputs.time}) = 6×${inputs.time} - 6`;
          break;

        default:
          throw new Error("Неизвестный тип расчета");
      }

      const historyItem: CalculationHistory = {
        type: config.name,
        result: calculatedResult.toFixed(2),
        calculation,
        timestamp: new Date().toLocaleTimeString(),
      }

      setResult(calculatedResult);
      setHistory(prev => [historyItem, ...prev.slice(0, 9)]);
    } catch (error) {
      Alert.alert('Ошибка', (error as Error).message);
    }
  }

  const clearInputs = (): void => {
    setInputs({
      time: '',
      initialVelocity: '0',
      initialPosition: '0'
    });
    setResult(null);
  };

  const clearHistory = () => {
    setHistory([]);
  }

  const handleMotionTypeChange = (newType: MotionType) => {
    setMotionType(newType);
    clearInputs();
  }

  const handleInputChange = (key: keyof MotionInputs, value: string) => {
    setInputs(prevState => ({ ...prevState, [key]: value }));
  }

  const renderInputs = (): JSX.Element => {
    const config = motionConfigs[motionType];
    return (
        <View style={styles.inputGroup}>
          {config.inputs.map((input) => (
              <InputField
                  key={input.key}
                  placeholderText={input.placeholder}
                  value={inputs[input.key]}
                  label={input.label}
                  onChangeText={(text) => handleInputChange(input.key, text)} />
          ))}
        </View>
    )
  }

  const currentConfig = motionConfigs[motionType];

  return (
      <KeyboardAvoidingView style={styles.container}
                            behavior={Platform.OS === 'ios' ? 'padding' : 'height'}>
        <ScrollView style={styles.scrollView}
                    showsVerticalScrollIndicator={false}>
          <Text style={styles.title}>Калькулятор движения Tesla</Text>

          <View style={styles.motionSelector}>
            <Text style={styles.sectionTitle}>Выберите расчет</Text>
            <ScrollView horizontal showsHorizontalScrollIndicator={false}
                        style={styles.motionScroll}>
              {(Object.keys(motionConfigs) as MotionType[]).map((type) => (
                  <MotionButton
                      key={type}
                      motionType={motionConfigs[type].name}
                      isActive={motionType == type}
                      onPress={() => handleMotionTypeChange(type)} />
              ))}
            </ScrollView>

            <View style={styles.formulaSection}>
              <Text style={styles.formulaLabel}>Основная функция расстояния:</Text>
              <Text style={styles.mainFormula}>S(t) = t³ - 3t² + 2</Text>
              <Text style={styles.formulaLabel}>Расчетная формула:</Text>
              <Text style={styles.formulaText}>{currentConfig.formula}</Text>
              <Text style={styles.descriptionText}>{currentConfig.description}</Text>
            </View>

            <View style={styles.inputSection}>
              <Text style={styles.sectionTitle}>Параметры</Text>
              {renderInputs()}
            </View>

            <View style={styles.buttonGroup}>
              <TouchableOpacity style={styles.calculateButton}
                                onPress={calculateMotion}>
                <Text style={styles.calculateButtonText}>Рассчитать</Text>
              </TouchableOpacity>
              <TouchableOpacity style={styles.clearButton}
                                onPress={clearInputs}>
                <Text style={styles.clearButtonText}>Очистить</Text>
              </TouchableOpacity>
            </View>

            {result !== null && (
                <View style={styles.resultSection}>
                  <Text style={styles.resultTitle}>Результат:</Text>
                  <Text style={styles.resultValue}>
                    {motionType === 'speed' ? `V(${inputs.time}) = ${result.toFixed(2)}` :
                        `a(${inputs.time}) = ${result.toFixed(2)}`}
                  </Text>
                  <Text style={styles.additionalInfo}>
                    Расстояние в момент t={inputs.time}: S({inputs.time}) = {calculateDistance(parseFloat(inputs.time)).toFixed(2)}
                  </Text>
                </View>
            )}

            {history.length > 0 && (
                <View style={styles.historySection}>
                  <View style={styles.historyHeader}>
                    <Text style={styles.sectionTitle}>История расчетов</Text>
                    <TouchableOpacity onPress={clearHistory}>
                      <Text style={styles.clearHistoryText}>Очистить</Text>
                    </TouchableOpacity>
                  </View>
                  {history.map((item, index) => (
                      <HistoryItem item={item} key={index} />
                  ))}
                </View>
            )}
          </View>
        </ScrollView>
      </KeyboardAvoidingView>
  )
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#f5f5f5"
  },
  scrollView: {
    flex: 1,
    padding: 20,
    paddingTop: 60
  },
  title: {
    fontSize: 28,
    fontWeight: "bold",
    textAlign: "center",
    marginBottom: 30,
    color: '#333',
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: "600",
    marginBottom: 15,
    color: '#444',
  },
  motionSelector: {
    marginBottom: 25,
  },
  motionScroll: {
    marginHorizontal: -5
  },
  formulaSection: {
    backgroundColor: "#fff",
    padding: 15,
    borderRadius: 10,
    marginBottom: 25,
    borderLeftWidth: 4,
    borderLeftColor: "#FF9500"
  },
  formulaLabel: {
    fontSize: 14,
    fontWeight: "600",
    color: '#666',
    marginBottom: 5
  },
  mainFormula: {
    fontSize: 16,
    fontWeight: "bold",
    color: '#FF9500',
    marginBottom: 10,
    fontStyle: 'italic',
  },
  formulaText: {
    fontSize: 16,
    fontWeight: "600",
    color: '#FF9500',
    fontStyle: 'italic',
    marginBottom: 5
  },
  descriptionText: {
    fontSize: 14,
    color: '#666',
    fontStyle: 'italic'
  },
  inputSection: {
    marginBottom: 25,
  },
  inputGroup: {
    gap: 5,
  },
  buttonGroup: {
    flexDirection: 'row',
    gap: 15,
    marginBottom: 25,
  },
  calculateButton: {
    flex: 2,
    backgroundColor: '#007AFF',
    padding: 18,
    borderRadius: 10,
    alignItems: 'center',
    shadowColor: '#007AFF',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.3,
    shadowRadius: 4,
    elevation: 5,
  },
  calculateButtonText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: '600',
  },
  clearButton: {
    flex: 1,
    backgroundColor: '#ff3b30',
    padding: 18,
    borderRadius: 10,
    alignItems: 'center',
    shadowColor: '#ff3b30',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.3,
    shadowRadius: 4,
    elevation: 5,
  },
  clearButtonText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: '600',
  },
  resultSection: {
    backgroundColor: '#fff',
    padding: 20,
    borderRadius: 10,
    borderLeftWidth: 4,
    borderLeftColor: '#34C759',
    marginBottom: 25,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.1,
    shadowRadius: 3,
    elevation: 3,
  },
  resultTitle: {
    fontSize: 16,
    fontWeight: '600',
    marginBottom: 10,
    color: '#666',
  },
  resultValue: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#34C759',
    marginBottom: 10,
  },
  additionalInfo: {
    fontSize: 14,
    color: '#666',
    fontStyle: 'italic',
  },
  historySection: {
    marginBottom: 25,
  },
  historyHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 15,
  },
  clearHistoryText: {
    color: '#ff3b30',
    fontSize: 14,
    fontWeight: '500',
  }
})