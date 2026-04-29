import React, { useCallback, useEffect, useState } from "react";
import { Dropdown, Table, App } from "antd";
import type { ColumnsType } from "antd/es/table";
import { useNavigate } from "react-router-dom";
import { usePermissions } from "@/hooks/usePermissions";
import PageHeader from "@/pages/admin/components/common/PageHeader";
import { downloadTempFile } from "@/lib/file-download-helper";
import {
  StockDto,
  GetStockForViewDto,
  StocksServiceProxy,
  FileDto,
} from "@api/generated/service-proxies";
import { useDataTable } from "@/hooks/useDataTable";
import CreateOrEditStockModal from "./components/CreateOrEditStockModal";
import ViewStockModal from "./components/ViewStockModal";
import { useServiceProxy } from "@/api/service-proxy-factory";
import L from "@/lib/L";
import { useTheme } from "@/hooks/useTheme";
import { DatePicker } from "antd";
import dayjs from "dayjs";

const StocksPage: React.FC = () => {
  const { isGranted } = usePermissions();
  const navigate = useNavigate();
  const stocksService = useServiceProxy(StocksServiceProxy, []);
  const { containerClass } = useTheme();
  const { modal } = App.useApp();

  const [filterText, setFilterText] = useState("");
    const [minQtyFilter, setMinQtyFilter] = useState<number | undefined>(undefined);
  const [maxQtyFilter, setMaxQtyFilter] = useState<number | undefined>(undefined);
  const [minExpiryDateFilter, setMinExpiryDateFilter] = useState<dayjs.Dayjs | null>(null);
  const [maxExpiryDateFilter, setMaxExpiryDateFilter] = useState<dayjs.Dayjs | null>(null);

    const [storeNameFilter, setStoreNameFilter] = useState("");
  const [productNameFilter, setProductNameFilter] = useState("");
  const [productVariantDisplayPropertyFilter, setProductVariantDisplayPropertyFilter] = useState("");

  const [advancedFiltersAreShown, setAdvancedFiltersAreShown] = useState(false);

  const [createVisible, setCreateVisible] = useState(false);
  const [editingStockId, setEditingStockId] = useState<number | undefined>();
    const [viewVisible, setViewVisible] = useState(false);
  const [viewingStock, setViewingStock] = useState<GetStockForViewDto | undefined>();
  
  

  const fetchFn = useCallback(
    (skipCount: number, maxResultCount: number, sorting: string) => {
      return stocksService.getAll(
        filterText,
        maxQtyFilter, minQtyFilter, maxExpiryDateFilter, minExpiryDateFilter, storeNameFilter, productNameFilter, productVariantDisplayPropertyFilter, sorting,
        skipCount,
        maxResultCount
      );
    },
    [filterText, minQtyFilter, maxQtyFilter, minExpiryDateFilter, maxExpiryDateFilter, storeNameFilter, productNameFilter, productVariantDisplayPropertyFilter, stocksService],
  );

  const { records, loading, pagination, handleTableChange, fetchData } =
    useDataTable<GetStockForViewDto>(fetchFn);

  useEffect(() => {
    fetchData();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const deleteStock = (record: GetStockForViewDto) => {
    modal.confirm({
      title: L("AreYouSure"),
      content: L("StockDeleteWarningMessage"),
      onOk: async () => {
        await stocksService.delete(record.stock.id);
        fetchData();
      },
    });
  };

    const exportToExcel = async () => {
    const columns = await stocksService.getStockExcelColumnsToExcel();
    const result = await stocksService.getStocksToExcel(
      filterText,
      columns,
      maxQtyFilter, minQtyFilter, maxExpiryDateFilter, minExpiryDateFilter, storeNameFilter, productNameFilter, productVariantDisplayPropertyFilter, 
    );
    downloadTempFile(result);
  };


  const getMenuItems = (record: GetStockForViewDto) => {
    const items: {
      key: string;
      label: string;
      onClick: () => void;
      danger?: boolean;
    }[] = [];

        items.push({
      key: "view",
      label: L("View")!,
      onClick: () => {
        setViewingStock(record);
        setViewVisible(true);
      },
    });


    if (isGranted("Pages.Stocks.Edit")) {
      items.push({
        key: "edit",
        label: L("Edit")!,
        onClick: () => {
          setEditingStockId(record.stock.id);
          setCreateVisible(true);
        },
      });
    }

    

    if (isGranted("Pages.Stocks.Delete")) {
      items.push({
        key: "delete",
        label: L("Delete")!,
        onClick: () => deleteStock(record),
        danger: true,
      });
    }

    return items;
  };

  const columns: ColumnsType<GetStockForViewDto> = [
    
    {
      title: L("Actions"),
      key: "actions",
      width: 130,
      render: (_, record) => {
        const items = getMenuItems(record);
        if (items.length === 0) return null;

        return (
          <Dropdown menu={{ items }} trigger={["click"]} placement="bottomLeft">
            <button
              type="button"
              className="btn btn-primary btn-sm dropdown-toggle d-flex align-items-center"
            >
              <i className="fa fa-cog"></i>
              <span className="ms-2">{L("Actions")}</span>
              <span className="caret ms-1"></span>
            </button>
          </Dropdown>
        );
      },
    },
        {
      title: L("Qty"),
      dataIndex: ["stock", "qty"],
      key: "qty",
      sorter: true,
    },
    {
      title: L("ExpiryDate"),
      dataIndex: ["stock", "expiryDate"],
      key: "expiryDate",
      sorter: true,
      render: (value: string | undefined) =>
        value ? dayjs(value).format("L LT") : "-",
    },

        {
      title: L("Name") + " (" + L("Store") + ")",
      dataIndex: "storeName",
      key: "storeName",
      sorter: true,
    },
    {
      title: L("Name") + " (" + L("Product") + ")",
      dataIndex: "productName",
      key: "productName",
      sorter: true,
    },
    {
      title: L("DisplayProperty") + " (" + L("ProductVariant") + ")",
      dataIndex: "productVariantDisplayProperty",
      key: "productVariantDisplayProperty",
      sorter: true,
    },

    
  ];

  return (
    <>
      <PageHeader
        title={L("Stocks")}
        description={L("StocksHeaderInfo")}
        actions={
          <div className="d-flex gap-2">
            <button
                  type="button"
                  className="btn btn-outline btn-outline-success btn-active-light-success"
                  onClick={() => exportToExcel()}
                >
                  <i className="far fa-file-excel btn-md-icon"></i>
                  <span className="d-none d-md-inline-block ms-2">
                    {L("ExportToExcel")}
                  </span>
                </button>
            {isGranted("Pages.Stocks.Create") && (
              <button
                className="btn btn-primary"
                onClick={() => {
                  setEditingStockId(undefined);
                  setCreateVisible(true);
                }}
              >
                <i className="fa fa-plus btn-md-icon"></i>
                <span className="d-none d-md-inline-block">
                  {L("CreateNewStock")}
                </span>
              </button>
            )}
          </div>
        }
      />

      <div className={containerClass}>
        <div className="card">
          <div className="card-body">
            <div className="row align-items-center mb-4">
              <div className="col-xl-12">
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
            </div>

            {advancedFiltersAreShown && (
              <div className="row mb-4">
                                <div className="col-md-3 mb-3">
                  <label className="form-label">{L("MinMax")} {L("Qty")}</label>
                  <div className="input-group">
                    <input
                      type="number"
                      className="form-control"
                      value={minQtyFilter ?? ""}
                      onChange={(e) => setMinQtyFilter(e.target.value ? Number(e.target.value) : undefined)}
                      placeholder={L("MinValue")}
                    />
                    <input
                      type="number"
                      className="form-control"
                      value={maxQtyFilter ?? ""}
                      onChange={(e) => setMaxQtyFilter(e.target.value ? Number(e.target.value) : undefined)}
                      placeholder={L("MaxValue")}
                    />
                  </div>
                </div>
                <div className="col-md-3 mb-3">
                  <label className="form-label">{L("ExpiryDateRange")}</label>
                  <div className="input-group">
                    <DatePicker
                      showTime
                      className="form-control"
                      value={minExpiryDateFilter}
                      onChange={(date) => setMinExpiryDateFilter(date)}
                      placeholder={L("MinValue")}
                    />
                    <DatePicker
                      showTime
                      className="form-control"
                      value={maxExpiryDateFilter}
                      onChange={(date) => setMaxExpiryDateFilter(date)}
                      placeholder={L("MaxValue")}
                    />
                  </div>
                </div>

                                <div className="col-md-3 mb-3">
                  <label className="form-label">
                    ({L("Store")}) {L("Name")}
                  </label>
                  <input
                    type="text"
                    className="form-control"
                    value={storeNameFilter}
                    onChange={(e) => setStoreNameFilter(e.target.value)}
                    onKeyDown={(e) => e.key === "Enter" && fetchData()}
                  />
                </div>
                <div className="col-md-3 mb-3">
                  <label className="form-label">
                    ({L("Product")}) {L("Name")}
                  </label>
                  <input
                    type="text"
                    className="form-control"
                    value={productNameFilter}
                    onChange={(e) => setProductNameFilter(e.target.value)}
                    onKeyDown={(e) => e.key === "Enter" && fetchData()}
                  />
                </div>
                <div className="col-md-3 mb-3">
                  <label className="form-label">
                    ({L("ProductVariant")}) {L("DisplayProperty")}
                  </label>
                  <input
                    type="text"
                    className="form-control"
                    value={productVariantDisplayPropertyFilter}
                    onChange={(e) => setProductVariantDisplayPropertyFilter(e.target.value)}
                    onKeyDown={(e) => e.key === "Enter" && fetchData()}
                  />
                </div>

              </div>
            )}

            {advancedFiltersAreShown && (
              <div className="row mb-4">
                <div className="col-sm-12 text-end">
                  <button
                    className="btn btn-primary"
                    onClick={() => fetchData()}
                    type="button"
                  >
                    <i className="fa fa-sync btn-md-icon"></i>
                    <span className="d-none d-md-inline-block ms-2">
                      {L("Refresh")}
                    </span>
                  </button>
                </div>
              </div>
            )}

            <div className="row mb-4">
              <div className="col-sm-12">
                <span
                  className="clickable-item text-muted"
                  style={{ cursor: "pointer" }}
                  onClick={() => setAdvancedFiltersAreShown(!advancedFiltersAreShown)}
                >
                  <i className={`fa ${advancedFiltersAreShown ? "fa-angle-up" : "fa-angle-down"}`}></i>{" "}
                  {advancedFiltersAreShown ? L("HideAdvancedFilters") : L("ShowAdvancedFilters")}
                </span>
              </div>
            </div>

            <Table
              columns={columns}
              dataSource={records}
              rowKey={(record) => record.stock.id}
              loading={loading}
              pagination={pagination}
              onChange={(p, _, s) =>
                handleTableChange(p, Array.isArray(s) ? s[0] : s)
              }
              scroll={{ x: "max-content" }}
              expandable={{
                
                expandedRowRender: (record) => (
                  <>
                    
                  </>
                ),
                rowExpandable: () => false,
              }}
            />
          </div>
        </div>
      </div>

      <CreateOrEditStockModal
        visible={createVisible}
        onClose={() => {
          setCreateVisible(false);
          setEditingStockId(undefined);
        }}
        onSaved={() => fetchData()}
        stockId={editingStockId}
      />
      
      <ViewStockModal
        visible={viewVisible}
        onClose={() => {
          setViewVisible(false);
          setViewingStock(undefined);
        }}
        data={viewingStock}
      />
    </>
  );
};

export default StocksPage;
