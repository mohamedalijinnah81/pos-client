import React, { useCallback, useEffect, useState } from "react";
import { Dropdown, Table, App } from "antd";
import type { ColumnsType } from "antd/es/table";
import { useNavigate } from "react-router-dom";
import { usePermissions } from "@/hooks/usePermissions";
import PageHeader from "@/pages/admin/components/common/PageHeader";
import { downloadTempFile } from "@/lib/file-download-helper";
import {
  ProductVariantDto,
  GetProductVariantForViewDto,
  ProductVariantsServiceProxy,
  FileDto,
} from "@api/generated/service-proxies";
import { useDataTable } from "@/hooks/useDataTable";
import CreateOrEditProductVariantModal from "./components/CreateOrEditProductVariantModal";
import ViewProductVariantModal from "./components/ViewProductVariantModal";
import { useServiceProxy } from "@/api/service-proxy-factory";
import L from "@/lib/L";
import { useTheme } from "@/hooks/useTheme";

const ProductVariantsPage: React.FC = () => {
  const { isGranted } = usePermissions();
  const navigate = useNavigate();
  const productVariantsService = useServiceProxy(ProductVariantsServiceProxy, []);
  const { containerClass } = useTheme();
  const { modal } = App.useApp();

  const [filterText, setFilterText] = useState("");
    const [sizeFilter, setSizeFilter] = useState("");
  const [colorFilter, setColorFilter] = useState("");
  const [minPriceFilter, setMinPriceFilter] = useState<number | undefined>(undefined);
  const [maxPriceFilter, setMaxPriceFilter] = useState<number | undefined>(undefined);
  const [barcodeFilter, setBarcodeFilter] = useState("");
  const [skuFilter, setSkuFilter] = useState("");

    const [productNameFilter, setProductNameFilter] = useState("");

  const [advancedFiltersAreShown, setAdvancedFiltersAreShown] = useState(false);

  const [createVisible, setCreateVisible] = useState(false);
  const [editingProductVariantId, setEditingProductVariantId] = useState<number | undefined>();
    const [viewVisible, setViewVisible] = useState(false);
  const [viewingProductVariant, setViewingProductVariant] = useState<GetProductVariantForViewDto | undefined>();
  
  

  const fetchFn = useCallback(
    (skipCount: number, maxResultCount: number, sorting: string) => {
      return productVariantsService.getAll(
        filterText,
        sizeFilter, colorFilter, maxPriceFilter, minPriceFilter, barcodeFilter, skuFilter, productNameFilter, sorting,
        skipCount,
        maxResultCount
      );
    },
    [filterText, sizeFilter, colorFilter, minPriceFilter, maxPriceFilter, barcodeFilter, skuFilter, productNameFilter, productVariantsService],
  );

  const { records, loading, pagination, handleTableChange, fetchData } =
    useDataTable<GetProductVariantForViewDto>(fetchFn);

  useEffect(() => {
    fetchData();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const deleteProductVariant = (record: GetProductVariantForViewDto) => {
    modal.confirm({
      title: L("AreYouSure"),
      content: L("ProductVariantDeleteWarningMessage"),
      onOk: async () => {
        await productVariantsService.delete(record.productVariant.id);
        fetchData();
      },
    });
  };

    const exportToExcel = async () => {
    const columns = await productVariantsService.getProductVariantExcelColumnsToExcel();
    const result = await productVariantsService.getProductVariantsToExcel(
      filterText,
      columns,
      sizeFilter, colorFilter, maxPriceFilter, minPriceFilter, barcodeFilter, skuFilter, productNameFilter, 
    );
    downloadTempFile(result);
  };


  const getMenuItems = (record: GetProductVariantForViewDto) => {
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
        setViewingProductVariant(record);
        setViewVisible(true);
      },
    });


    if (isGranted("Pages.ProductVariants.Edit")) {
      items.push({
        key: "edit",
        label: L("Edit")!,
        onClick: () => {
          setEditingProductVariantId(record.productVariant.id);
          setCreateVisible(true);
        },
      });
    }

    

    if (isGranted("Pages.ProductVariants.Delete")) {
      items.push({
        key: "delete",
        label: L("Delete")!,
        onClick: () => deleteProductVariant(record),
        danger: true,
      });
    }

    return items;
  };

  const columns: ColumnsType<GetProductVariantForViewDto> = [
    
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
      title: L("Size"),
      dataIndex: ["productVariant", "size"],
      key: "size",
      sorter: true,
    },
    {
      title: L("Color"),
      dataIndex: ["productVariant", "color"],
      key: "color",
      sorter: true,
    },
    {
      title: L("Price"),
      dataIndex: ["productVariant", "price"],
      key: "price",
      sorter: true,
    },
    {
      title: L("Barcode"),
      dataIndex: ["productVariant", "barcode"],
      key: "barcode",
      sorter: true,
    },
    {
      title: L("Sku"),
      dataIndex: ["productVariant", "sku"],
      key: "sku",
      sorter: true,
    },

        {
      title: L("Name") + " (" + L("Product") + ")",
      dataIndex: "productName",
      key: "productName",
      sorter: true,
    },

    
  ];

  return (
    <>
      <PageHeader
        title={L("ProductVariants")}
        description={L("ProductVariantsHeaderInfo")}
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
            {isGranted("Pages.ProductVariants.Create") && (
              <button
                className="btn btn-primary"
                onClick={() => {
                  setEditingProductVariantId(undefined);
                  setCreateVisible(true);
                }}
              >
                <i className="fa fa-plus btn-md-icon"></i>
                <span className="d-none d-md-inline-block">
                  {L("CreateNewProductVariant")}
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
                  <label className="form-label">{L("Size")}</label>
                  <input
                    type="text"
                    className="form-control"
                    value={sizeFilter}
                    onChange={(e) => setSizeFilter(e.target.value)}
                    onKeyDown={(e) => e.key === "Enter" && fetchData()}
                  />
                </div>
                <div className="col-md-3 mb-3">
                  <label className="form-label">{L("Color")}</label>
                  <input
                    type="text"
                    className="form-control"
                    value={colorFilter}
                    onChange={(e) => setColorFilter(e.target.value)}
                    onKeyDown={(e) => e.key === "Enter" && fetchData()}
                  />
                </div>
                <div className="col-md-3 mb-3">
                  <label className="form-label">{L("MinMax")} {L("Price")}</label>
                  <div className="input-group">
                    <input
                      type="number"
                      className="form-control"
                      value={minPriceFilter ?? ""}
                      onChange={(e) => setMinPriceFilter(e.target.value ? Number(e.target.value) : undefined)}
                      placeholder={L("MinValue")}
                    />
                    <input
                      type="number"
                      className="form-control"
                      value={maxPriceFilter ?? ""}
                      onChange={(e) => setMaxPriceFilter(e.target.value ? Number(e.target.value) : undefined)}
                      placeholder={L("MaxValue")}
                    />
                  </div>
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
                  <label className="form-label">{L("Sku")}</label>
                  <input
                    type="text"
                    className="form-control"
                    value={skuFilter}
                    onChange={(e) => setSkuFilter(e.target.value)}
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
              rowKey={(record) => record.productVariant.id}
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

      <CreateOrEditProductVariantModal
        visible={createVisible}
        onClose={() => {
          setCreateVisible(false);
          setEditingProductVariantId(undefined);
        }}
        onSaved={() => fetchData()}
        productVariantId={editingProductVariantId}
      />
      
      <ViewProductVariantModal
        visible={viewVisible}
        onClose={() => {
          setViewVisible(false);
          setViewingProductVariant(undefined);
        }}
        data={viewingProductVariant}
      />
    </>
  );
};

export default ProductVariantsPage;
