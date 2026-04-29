import React, { useCallback, useEffect, useState } from "react";
import { Modal, Table, Radio } from "antd";
import type { ColumnsType } from "antd/es/table";
import {
  PurchaseOrdersServiceProxy,
  PurchaseOrderSupplierLookupTableDto,
} from "@api/generated/service-proxies";
import { useServiceProxy } from "@/api/service-proxy-factory";
import { useDataTable } from "@/hooks/useDataTable";
import L from "@/lib/L";

interface SupplierLookupTableModalProps {
  visible: boolean;
  onClose: () => void;
  onSelect: (id: number, displayValue: string) => void;
}

const SupplierLookupTableModal: React.FC<SupplierLookupTableModalProps> = ({
  visible,
  onClose,
  onSelect,
}) => {
  const purchaseOrdersService = useServiceProxy(PurchaseOrdersServiceProxy, []);
  const [filterText, setFilterText] = useState("");
  const [selectedRow, setSelectedRow] = useState<PurchaseOrderSupplierLookupTableDto | null>(null);

  const fetchFn = useCallback(
    (skipCount: number, maxResultCount: number, sorting: string) => {
      return purchaseOrdersService.getAllSupplierForLookupTable(
        filterText,
        sorting,
        skipCount,
        maxResultCount
      );
    },
    [filterText, purchaseOrdersService]
  );

  const { records, loading, pagination, handleTableChange, fetchData } =
    useDataTable<PurchaseOrderSupplierLookupTableDto>(fetchFn);

  useEffect(() => {
    if (visible) {
      setSelectedRow(null);
      fetchData();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [visible]);

  const handleSelect = () => {
    if (selectedRow) {
      onSelect(selectedRow.id!, selectedRow.displayName ?? "");
    }
  };

  const columns: ColumnsType<PurchaseOrderSupplierLookupTableDto> = [
    {
      title: "",
      key: "selection",
      width: 50,
      render: (_, record) => (
        <Radio
          checked={selectedRow?.id === record.id}
          onChange={() => setSelectedRow(record)}
        />
      ),
    },
    {
      title: L("DisplayName"),
      dataIndex: "displayName",
      key: "displayName",
    },
  ];

  return (
    <Modal
      title={L("PickSupplier")}
      open={visible}
      onCancel={onClose}
      onOk={handleSelect}
      okButtonProps={{ disabled: !selectedRow }}
      width={600}
      zIndex={1100}
    >
      <div className="mb-3">
        <div className="input-group">
          <input
            type="text"
            className="form-control"
            placeholder={L("SearchWithThreeDot")}
            value={filterText}
            onChange={(e) => setFilterText(e.target.value)}
            onKeyDown={(e) => e.key === "Enter" && fetchData()}
          />
          <button
            className="btn btn-primary"
            type="button"
            onClick={() => fetchData()}
          >
            <i className="flaticon-search-1"></i>
          </button>
        </div>
      </div>

      <Table
        columns={columns}
        dataSource={records}
        rowKey="id"
        loading={loading}
        pagination={pagination}
        onChange={(p, _, s) =>
          handleTableChange(p, Array.isArray(s) ? s[0] : s)
        }
        size="small"
        onRow={(record) => ({
          onClick: () => setSelectedRow(record),
          onDoubleClick: () => {
            setSelectedRow(record);
            if (record) {
              onSelect(record.id!, record.displayName ?? "");
            }
          },
        })}
      />
    </Modal>
  );
};

export default SupplierLookupTableModal;
