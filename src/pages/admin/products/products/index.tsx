import React, { useCallback, useEffect, useState } from "react";
import { Dropdown, Table, App } from "antd";
import type { ColumnsType } from "antd/es/table";
import { useNavigate } from "react-router-dom";
import { usePermissions } from "@/hooks/usePermissions";
import PageHeader from "@/pages/admin/components/common/PageHeader";
import { downloadTempFile } from "@/lib/file-download-helper";
import {
  ProductDto,
  GetProductForViewDto,
  ProductsServiceProxy,
  FileDto,
} from "@api/generated/service-proxies";
import { useDataTable } from "@/hooks/useDataTable";
import CreateOrEditProductModal from "./components/CreateOrEditProductModal";
import ViewProductModal from "./components/ViewProductModal";
import { useServiceProxy } from "@/api/service-proxy-factory";
import L from "@/lib/L";
import { useTheme } from "@/hooks/useTheme";

const ProductsPage: React.FC = () => {
  const { isGranted } = usePermissions();
  const navigate = useNavigate();
  const productsService = useServiceProxy(ProductsServiceProxy, []);
  const { containerClass } = useTheme();
  const { modal } = App.useApp();

  const [filterText, setFilterText] = useState("");
    const [nameFilter, setNameFilter] = useState("");
  const [barcodeFilter, setBarcodeFilter] = useState("");
  const [categoryFilter, setCategoryFilter] = useState("");
  const [minBasePriceFilter, setMinBasePriceFilter] = useState<number | undefined>(undefined);
  const [maxBasePriceFilter, setMaxBasePriceFilter] = useState<number | undefined>(undefined);
  const [isWeightBasedFilter, setIsWeightBasedFilter] = useState<number>(-1);
  const [unitFilter, setUnitFilter] = useState("");

    const [taxRateNameFilter, setTaxRateNameFilter] = useState("");

  const [advancedFiltersAreShown, setAdvancedFiltersAreShown] = useState(false);

  const [createVisible, setCreateVisible] = useState(false);
  const [editingProductId, setEditingProductId] = useState<number | undefined>();
    const [viewVisible, setViewVisible] = useState(false);
  const [viewingProduct, setViewingProduct] = useState<GetProductForViewDto | undefined>();
  
  

  const fetchFn = useCallback(
    (skipCount: number, maxResultCount: number, sorting: string) => {
      return productsService.getAll(
        filterText,
        nameFilter, barcodeFilter, categoryFilter, maxBasePriceFilter, minBasePriceFilter, isWeightBasedFilter, unitFilter, taxRateNameFilter, sorting,
        skipCount,
        maxResultCount
      );
    },
    [filterText, nameFilter, barcodeFilter, categoryFilter, minBasePriceFilter, maxBasePriceFilter, isWeightBasedFilter, unitFilter, taxRateNameFilter, productsService],
  );

  const { records, loading, pagination, handleTableChange, fetchData } =
    useDataTable<GetProductForViewDto>(fetchFn);

  useEffect(() => {
    fetchData();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const deleteProduct = (record: GetProductForViewDto) => {
    modal.confirm({
      title: L("AreYouSure"),
      content: L("ProductDeleteWarningMessage"),
      onOk: async () => {
        await productsService.delete(record.product.id);
        fetchData();
      },
    });
  };

    const exportToExcel = async () => {
    const columns = await productsService.getProductExcelColumnsToExcel();
    const result = await productsService.getProductsToExcel(
      filterText,
      columns,
      nameFilter, barcodeFilter, categoryFilter, maxBasePriceFilter, minBasePriceFilter, isWeightBasedFilter, unitFilter, taxRateNameFilter, 
    );
    downloadTempFile(result);
  };


  const getMenuItems = (record: GetProductForViewDto) => {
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
        setViewingProduct(record);
        setViewVisible(true);
      },
    });


    if (isGranted("Pages.Products.Edit")) {
      items.push({
        key: "edit",
        label: L("Edit")!,
        onClick: () => {
          setEditingProductId(record.product.id);
          setCreateVisible(true);
        },
      });
    }

    

    if (isGranted("Pages.Products.Delete")) {
      items.push({
        key: "delete",
        label: L("Delete")!,
        onClick: () => deleteProduct(record),
        danger: true,
      });
    }

    return items;
  };

  const columns: ColumnsType<GetProductForViewDto> = [
    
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
      title: L("Name"),
      dataIndex: ["product", "name"],
      key: "name",
      sorter: true,
    },
    {
      title: L("Barcode"),
      dataIndex: ["product", "barcode"],
      key: "barcode",
      sorter: true,
    },
    {
      title: L("Category"),
      dataIndex: ["product", "category"],
      key: "category",
      sorter: true,
    },
    {
      title: L("BasePrice"),
      dataIndex: ["product", "basePrice"],
      key: "basePrice",
      sorter: true,
    },
    {
      title: L("IsWeightBased"),
      dataIndex: ["product", "isWeightBased"],
      key: "isWeightBased",
      sorter: true,
      render: (value: boolean) =>
        value ? (
          <i className="fa fa-check-circle text-success" />
        ) : (
          <i className="fa fa-times-circle text-muted" />
        ),
    },
    {
      title: L("Unit"),
      dataIndex: ["product", "unit"],
      key: "unit",
      sorter: true,
    },

        {
      title: L("Name") + " (" + L("TaxRate") + ")",
      dataIndex: "taxRateName",
      key: "taxRateName",
      sorter: true,
    },

    
  ];

  return (
    <>
      <PageHeader
        title={L("Products")}
        description={L("ProductsHeaderInfo")}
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
            {isGranted("Pages.Products.Create") && (
              <button
                className="btn btn-primary"
                onClick={() => {
                  setEditingProductId(undefined);
                  setCreateVisible(true);
                }}
              >
                <i className="fa fa-plus btn-md-icon"></i>
                <span className="d-none d-md-inline-block">
                  {L("CreateNewProduct")}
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
                  <label className="form-label">{L("Name")}</label>
                  <input
                    type="text"
                    className="form-control"
                    value={nameFilter}
                    onChange={(e) => setNameFilter(e.target.value)}
                    onKeyDown={(e) => e.key === "Enter" && fetchData()}
                  />
                </div>
                <div className="col-md-3 mb-3">
                  <label className="form-label">{L("Barcode")}</label>
                  <input
                    type="text"
                    className="form-control"
                    value={barcodeFilter}
                    onChange={(e) => setBarcodeFilter(e.target.value)}
                    onKeyDown={(e) => e.key === "Enter" && fetchData()}
                  />
                </div>
                <div className="col-md-3 mb-3">
                  <label className="form-label">{L("Category")}</label>
                  <input
                    type="text"
                    className="form-control"
                    value={categoryFilter}
                    onChange={(e) => setCategoryFilter(e.target.value)}
                    onKeyDown={(e) => e.key === "Enter" && fetchData()}
                  />
                </div>
                <div className="col-md-3 mb-3">
                  <label className="form-label">{L("MinMax")} {L("BasePrice")}</label>
                  <div className="input-group">
                    <input
                      type="number"
                      className="form-control"
                      value={minBasePriceFilter ?? ""}
                      onChange={(e) => setMinBasePriceFilter(e.target.value ? Number(e.target.value) : undefined)}
                      placeholder={L("MinValue")}
                    />
                    <input
                      type="number"
                      className="form-control"
                      value={maxBasePriceFilter ?? ""}
                      onChange={(e) => setMaxBasePriceFilter(e.target.value ? Number(e.target.value) : undefined)}
                      placeholder={L("MaxValue")}
                    />
                  </div>
                </div>
                <div className="col-md-3 mb-3">
                  <label className="form-label">{L("IsWeightBased")}</label>
                  <select
                    className="form-select"
                    value={isWeightBasedFilter}
                    onChange={(e) => setIsWeightBasedFilter(Number(e.target.value))}
                  >
                    <option value={-1}>{L("All")}</option>
                    <option value={0}>{L("False")}</option>
                    <option value={1}>{L("True")}</option>
                  </select>
                </div>
                <div className="col-md-3 mb-3">
                  <label className="form-label">{L("Unit")}</label>
                  <input
                    type="text"
                    className="form-control"
                    value={unitFilter}
                    onChange={(e) => setUnitFilter(e.target.value)}
                    onKeyDown={(e) => e.key === "Enter" && fetchData()}
                  />
                </div>

                                <div className="col-md-3 mb-3">
                  <label className="form-label">
                    ({L("TaxRate")}) {L("Name")}
                  </label>
                  <input
                    type="text"
                    className="form-control"
                    value={taxRateNameFilter}
                    onChange={(e) => setTaxRateNameFilter(e.target.value)}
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
              rowKey={(record) => record.product.id}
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

      <CreateOrEditProductModal
        visible={createVisible}
        onClose={() => {
          setCreateVisible(false);
          setEditingProductId(undefined);
        }}
        onSaved={() => fetchData()}
        productId={editingProductId}
      />
      
      <ViewProductModal
        visible={viewVisible}
        onClose={() => {
          setViewVisible(false);
          setViewingProduct(undefined);
        }}
        data={viewingProduct}
      />
    </>
  );
};

export default ProductsPage;
