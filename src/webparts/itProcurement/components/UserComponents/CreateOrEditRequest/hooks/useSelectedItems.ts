import { useMemo, useState } from "react";
import { IItem, ISelectedItem } from "../../../../types/UserTypes";

const useSelectedItems = () => {
  const [selectedItems, setSelectedItems] = useState<ISelectedItem[]>([]);
  const [searchText, setSearchText] = useState("");

  const totalAmount = useMemo(() => {
    return selectedItems.reduce((sum, item) => sum + item.LineTotal, 0);
  }, [selectedItems]);

  const filteredItems = (items: IItem[]) => {
    return items.filter(
      (item) =>
        item.Title.toLowerCase().includes(searchText.toLowerCase()) ||
        item.Description.toLowerCase().includes(searchText.toLowerCase()),
    );
  };

  const handleSelectItem = (item: IItem) => {
    const alreadyExists = selectedItems.some((x) => x.Id === item.Id);

    if (alreadyExists) {
      setSearchText("");
      return;
    }

    setSelectedItems((prev) => [
      ...prev,
      {
        ...item,
        Quantity: 1,
        LineTotal: item.UnitPrice,
      },
    ]);

    setSearchText("");
  };

  const handleRemoveItem = (itemId: number) => {
    setSelectedItems((prev) => prev.filter((item) => item.Id !== itemId));
  };

  const handleQuantityChange = (itemId: number, quantity: number) => {
    setSelectedItems((prev) =>
      prev.map((item) =>
        item.Id === itemId
          ? {
              ...item,
              Quantity: Math.max(1, quantity),
              LineTotal: item.UnitPrice * Math.max(1, quantity),
            }
          : item,
      ),
    );
  };

  const resetSelectedItems = () => {
    setSelectedItems([]);
  };

  return {
    selectedItems,
    setSelectedItems,
    searchText,
    setSearchText,
    totalAmount,
    filteredItems,
    handleSelectItem,
    handleRemoveItem,
    handleQuantityChange,
    resetSelectedItems,
  };
};

export default useSelectedItems;
