// Lab1_Task2_Procedural_2.cpp : Этот файл содержит функцию "main". Здесь начинается и заканчивается выполнение программы.
//

// Задание. Отсортировать клиентов по возрастанию задолженности двумя методами: методом выбора и пузырьковым методом.
//          Изменить код и поменять пузырьковую сортировку на сортировку вставками.

#include <iostream>
#include <vector>
#include <utility>
#include <locale>
#include <functional>

#include <bsoncxx/builder/basic/document.hpp>
#include <mongocxx/client.hpp>
#include <mongocxx/instance.hpp>
#include <mongocxx/uri.hpp>

using namespace std;

vector<pair<string, double>> getDebtorsVector() {

    // Подключение к MongoDB
    mongocxx::instance instance;
    mongocxx::uri uri("mongodb://localhost:27017");
    mongocxx::client client(uri);
    auto db = client["CLientsDB"];
    auto collection = db["Debtors"];

    // Сбор данных из MongoDB
    auto debtorsDB = collection.find({});
    vector<pair<string, double>> debtors;

    // Собираем данные в вектор для дальнейшей работы
    for (auto&& debtor : debtorsDB)
    {
        pair<string, double> deb{ string(debtor[u8"Company Name"].get_string().value), debtor[u8"Debt"].get_double() };
        debtors.push_back(deb);
    }

    return debtors;
}

// Сортировка выбором
void selectionSort(vector<pair<string, double>>& vec, function<bool(double, double)> comparison) {
    int n = vec.size();

    for (int i = 0; i < n - 1; i++) {
        int mI = i;

        for (int j = i + 1; j < n; j++) {
            if (comparison(vec[j].second, vec[mI].second)) {
                mI = j;
            }
        }

        pair<string, double> temp = vec[i];
        vec[i] = vec[mI];
        vec[mI] = temp;
    }
}

// Сортировка вставками
void insertionSort(vector<pair<string, double>>& vec, function<bool(double, double)> comparison)
{
    for (int i = 1; i < static_cast<int>(vec.size()); ++i)
    {
        auto key = vec[i];
        int j = i - 1;

        // Используем компаратор вместо фиксированного сравнения
        while (j >= 0 && comparison(key.second, vec[j].second))
        {
            vec[j + 1] = vec[j];
            --j;
        }
        vec[j + 1] = key;
    }
}

bool More(double a, double b) {
    return a < b;
}

bool Less(double a, double b) {
    return a > b;
}

int main()
{
    vector<pair<string, double>> debtors = getDebtorsVector();
    if (debtors.size() == 0) {
        return 1;
    }

    int n = debtors.size();

    // Сортировка по возрастанию (метод выбора)
    selectionSort(debtors, More);

    cout << "\nSort by ascending debt (selection method):\n";
    for (int i = 0; i < n; i++) {
        cout << i + 1 << ". " << debtors[i].first << ", " << debtors[i].second << endl;
    }

    // Сортировка по возрастанию (пузырьковый метод)
    insertionSort(debtors, Less);

    cout << "\nSort by ascending debt (bubble method):\n";
    for (int i = 0; i < n; i++) {
        cout << i + 1 << ". " << debtors[i].first << ", " << debtors[i].second << endl;
    }
}
