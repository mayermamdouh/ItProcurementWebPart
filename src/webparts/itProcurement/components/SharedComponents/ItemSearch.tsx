import React from "react";
import { IItem } from "../../types/UserTypes";
import styles from "../ItProcurement.module.scss";

interface IItemSearchProps {
  searchText: string;
  filteredItems: IItem[];
  onSearchChange: (value: string) => void;
  onSelectItem: (item: IItem) => void;
}

const ItemSearch = ({
  searchText,
  filteredItems,
  onSearchChange,
  onSelectItem,
}: IItemSearchProps) => {
  return (
    <div style={{ marginTop: 20 }} >
      <label
        style={{
          display: "block",
          marginBottom: "8px",
          fontWeight: 600,
        }}
      >
        Search Item
      </label>

      <div className={styles.searchContainer}>
        <input
          type="text"
          value={searchText}
          className={styles.inputSearchItems}
          placeholder="Search by title or description"
          onChange={(e) => onSearchChange(e.target.value)}
        />

        {searchText && filteredItems.length > 0 && (
          <div className={styles.dropdownList}>
            {filteredItems.map((item) => (
              <div
                key={item.Id}
                className={styles.dropdownItem}
                onClick={() => onSelectItem(item)}
              >
                <div className={styles.itemTitle}>{item.Title}</div>

                <div className={styles.itemDescription}>{item.Description}</div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};

export default ItemSearch;
