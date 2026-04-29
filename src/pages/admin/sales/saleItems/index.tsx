import React, { useCallback, useEffect, useState } from "react";
import { Dropdown, Table, App } from "antd";
import type { ColumnsType } from "antd/es/table";
import { useNavigate } from "react-router-dom";
import { usePermissions } from "@/hooks/usePermissions";
import PageHeader from "@/pages/admin/components/common/PageHeader";
import { downloadTempFile } from "@/lib/file-download-helper";
import {
  SaleItemDto,
  GetSaleItemForViewDto,
  SaleItemsServiceProxy,
  FileDto,
} from "@api/generated/service-proxies";
import { useDataTable } from "@/hooks/useDataTable";
import CreateOrEditSaleItemModal from "./components/CreateOrEditSaleItemModal";
import ViewSaleItemModal from "./components/ViewSaleItemModal";
import { useServiceProxy } from "@/api/service-proxy-factory";
import L from "@/lib/L";
import { useTheme } from "@/hooks/useTheme";

const SaleItemsPage: React.FC = () => {
  const { isGranted } = usePermissions();
  const navigate = useNavigate();
  const saleItemsService = useServiceProxy(SaleItemsServiceProxy, []);
  const { containerClass } = useTheme();
  const { modal } = App.useApp();

  const [filterText, setFilterText] = useState("");
    const [minQtyFilter, setMinQtyFilter] = useState<number | undefined>(undefined);
  const [maxQtyFilter, setMaxQtyFilter] = useState<number | undefined>(undefined);
  const [minUnitPriceFilter, setMinUnitPriceFilter] = useState<number | undefined>(undefined);
  const [maxUnitPriceFilter, setMaxUnitPriceFilter] = useState<number | undefined>(undefined);
  const [minLineTotalFilter, setMinLineTotalFilter] = useState<number | undefined>(undefined);
  const [maxLineTotalFilter, setMaxLineTotalFilter] = useState<number | undefined>(undefined);

    const [productNameFilter, setProductNameFilter] = useState("");
  const [productVariantDisplayPropertyFilter, setProductVariantDisplayPropertyFilter] = useState("");
  const [saleReceiptNoFilter, setSaleReceiptNoFilter] = useState("");

  const [advancedFiltersAreShown, setAdvancedFiltersAreShown] = useState(false);

  const [createVisible, setCreateVisible] = useState(false);
  const [editingSaleItemId, setEditingSaleItemId] = useState<number | undefined>();
    const [viewVisible, setViewVisible] = useState(false);
  const [viewingSaleItem, setViewingSaleItem] = useState<GetSaleItemForViewDto | undefined>();
  
  

  const fetchFn = useCallback(
    (skipCount: number, maxResultCount: number, sorting: string) => {
      return saleItemsService.getAll(
        filterText,
        maxQtyFilter, minQtyFilter, maxUnitPriceFilter, minUnitPriceFilter, maxLineTotalFilter, minLineTotalFilter, productNameFilter, productVariantDisplayPropertyFilter, saleReceiptNoFilter, sorting,
        skipCount,
        maxResultCount
      );
    },
    [filterText, minQtyFilter, maxQtyFilter, minUnitPriceFilter, maxUnitPriceFilter, minLineTotalFilter, maxLineTotalFilter, productNameFilter, productVariantDisplayPropertyFilter, saleReceiptNoFilter, saleItemsService],
  );

  const { records, loading, pagination, handleTableChange, fetchData } =
    useDataTable<GetSaleItemForViewDto>(fetchFn);

  useEffect(() => {
    fetchData();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const deleteSaleItem = (record: GetSaleItemForViewDto) => {
    modal.confirm({
      title: L("AreYouSure"),
      content: L("SaleItemDeleteWarningMessage"),
      onOk: async () => {
        await saleItemsService.delete(record.saleItem.id);
        fetchData();
      },
    });
  };

    const exportToExcel = async () => {
    const columns = await saleItemsService.getSaleItemExcelColumnsToExcel();
    const result = await saleItemsService.getSaleItemsToExcel(
      filterText,
      columns,
      maxQtyFilter, minQtyFilter, maxUnitPriceFilter, minUnitPriceFilter, maxLineTotalFilter, minLineTotalFilter, productNameFilter, productVariantDisplayPropertyFilter, saleReceiptNoFilter, 
    );
    downloadTempFile(result);
  };


  const getMenuItems = (record: GetSaleItemForViewDto) => {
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
        setViewingSaleItem(record);
        setViewVisible(true);
      },
    });


    if (isGranted("Pages.SaleItems.Edit")) {
      items.push({
        key: "edit",
        label: L("Edit")!,
        onClick: () => {
          setEditingSaleItemId(record.saleItem.id);
          setCreateVisible(true);
        },
      });
    }

    

    if (isGranted("Pages.SaleItems.Delete")) {
      items.push({
        key: "delete",
        label: L("Delete")!,
        onClick: () => deleteSaleItem(record),
        danger: true,
      });
    }

    return items;
  };

  const columns: ColumnsType<GetSaleItemForViewDto> = [
    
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
      dataIndex: ["saleItem", "qty"],
      key: "qty",
      sorter: true,
    },
    {
      title: L("UnitPrice"),
      dataIndex: ["saleItem", "unitPrice"],
      key: "unitPrice",
      sorter: true,
    },
    {
      title: L("LineTotal"),
      dataIndex: ["saleItem", "lineTotal"],
      key: "lineTotal",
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
    {
      title: L("ReceiptNo") + " (" + L("Sale") + ")",
      dataIndex: "saleReceiptNo",
      key: "saleReceiptNo",
      sorter: true,
    },

    
  ];

  return (
    <>
      <PageHeader
        title={L("SaleItems")}
        description={L("SaleItemsHeaderInfo")}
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
            {isGranted("Pages.SaleItems.Create") && (
              <button
                className="btn btn-primary"
                onClick={() => {
                  setEditingSaleItemId(undefined);
                  setCreateVisible(true);
                }}
              >
                <i className="fa fa-plus btn-md-icon"></i>
                <span className="d-none d-md-inline-block">
                  {L("CreateNewSaleItem")}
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
                  <label className="form-label">{L("MinMax")} {L("UnitPrice")}</label>
                  <div className="input-group">
                    <input
                      type="number"
                      className="form-control"
                      value={minUnitPriceFilter ?? ""}
                      onChange={(e) => setMinUnitPriceFilter(e.target.value ? Number(e.target.value) : undefined)}
                      placeholder={L("MinValue")}
                    />
                    <input
                      type="number"
                      className="form-control"
                      value={maxUnitPriceFilter ?? ""}
                      onChange={(e) => setMaxUnitPriceFilter(e.target.value ? Number(e.target.value) : undefined)}
                      placeholder={L("MaxValue")}
                    />
                  </div>
                </div>
                <div className="col-md-3 mb-3">
                  <label className="form-label">{L("MinMax")} {L("LineTotal")}</label>
                  <div className="input-group">
                    <input
                      type="number"
                      className="form-control"
                      value={minLineTotalFilter ?? ""}
                      onChange={(e) => setMinLineTotalFilter(e.target.value ? Number(e.target.value) : undefined)}
                      placeholder={L("MinValue")}
                    />
                    <input
                      type="number"
                      className="form-control"
                      value={maxLineTotalFilter ?? ""}
                      onChange={(e) => setMaxLineTotalFilter(e.target.value ? Number(e.target.value) : undefined)}
                      placeholder={L("MaxValue")}
                    />
                  </div>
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
                <div className="col-md-3 mb-3">
                  <label className="form-label">
                    ({L("Sale")}) {L("ReceiptNo")}
                  </label>
                  <input
                    type="text"
                    className="form-control"
                    value={saleReceiptNoFilter}
                    onChange={(e) => setSaleReceiptNoFilter(e.target.value)}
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
              rowKey={(record) => record.saleItem.id}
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

      <CreateOrEditSaleItemModal
        visible={createVisible}
        onClose={() => {
          setCreateVisible(false);
          setEditingSaleItemId(undefined);
        }}
        onSaved={() => fetchData()}
        saleItemId={editingSaleItemId}
      />
      
      <ViewSaleItemModal
        visible={viewVisible}
        onClose={() => {
          setViewVisible(false);
          setViewingSaleItem(undefined);
        }}
        data={viewingSaleItem}
      />
    </>
  );
};

export default SaleItemsPage;
