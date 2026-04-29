import React, { useCallback, useEffect, useState } from "react";
import { Dropdown, Table, App } from "antd";
import type { ColumnsType } from "antd/es/table";
import { useNavigate } from "react-router-dom";
import { usePermissions } from "@/hooks/usePermissions";
import PageHeader from "@/pages/admin/components/common/PageHeader";
import { downloadTempFile } from "@/lib/file-download-helper";
import {
  CompanySettingDto,
  GetCompanySettingForViewDto,
  CompanySettingsServiceProxy,
  FileDto,
} from "@api/generated/service-proxies";
import { useDataTable } from "@/hooks/useDataTable";
import CreateOrEditCompanySettingModal from "./components/CreateOrEditCompanySettingModal";
import ViewCompanySettingModal from "./components/ViewCompanySettingModal";
import { useServiceProxy } from "@/api/service-proxy-factory";
import L from "@/lib/L";
import { useTheme } from "@/hooks/useTheme";

const CompanySettingsPage: React.FC = () => {
  const { isGranted } = usePermissions();
  const navigate = useNavigate();
  const companySettingsService = useServiceProxy(CompanySettingsServiceProxy, []);
  const { containerClass } = useTheme();
  const { modal } = App.useApp();

  const [filterText, setFilterText] = useState("");
    const [multiStoreFilter, setMultiStoreFilter] = useState<number>(-1);
  const [productVariantsFilter, setProductVariantsFilter] = useState<number>(-1);
  const [weightBasedProductsFilter, setWeightBasedProductsFilter] = useState<number>(-1);
  const [expiryTrackingFilter, setExpiryTrackingFilter] = useState<number>(-1);
  const [loyaltyPointsFilter, setLoyaltyPointsFilter] = useState<number>(-1);
  const [minOfflineAllowedDaysFilter, setMinOfflineAllowedDaysFilter] = useState<number | undefined>(undefined);
  const [maxOfflineAllowedDaysFilter, setMaxOfflineAllowedDaysFilter] = useState<number | undefined>(undefined);
  const [primaryColorFilter, setPrimaryColorFilter] = useState("");

  
  const [advancedFiltersAreShown, setAdvancedFiltersAreShown] = useState(false);

  const [createVisible, setCreateVisible] = useState(false);
  const [editingCompanySettingId, setEditingCompanySettingId] = useState<number | undefined>();
    const [viewVisible, setViewVisible] = useState(false);
  const [viewingCompanySetting, setViewingCompanySetting] = useState<GetCompanySettingForViewDto | undefined>();
  
  

  const fetchFn = useCallback(
    (skipCount: number, maxResultCount: number, sorting: string) => {
      return companySettingsService.getAll(
        filterText,
        multiStoreFilter, productVariantsFilter, weightBasedProductsFilter, expiryTrackingFilter, loyaltyPointsFilter, maxOfflineAllowedDaysFilter, minOfflineAllowedDaysFilter, primaryColorFilter, sorting,
        skipCount,
        maxResultCount
      );
    },
    [filterText, multiStoreFilter, productVariantsFilter, weightBasedProductsFilter, expiryTrackingFilter, loyaltyPointsFilter, minOfflineAllowedDaysFilter, maxOfflineAllowedDaysFilter, primaryColorFilter, companySettingsService],
  );

  const { records, loading, pagination, handleTableChange, fetchData } =
    useDataTable<GetCompanySettingForViewDto>(fetchFn);

  useEffect(() => {
    fetchData();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const deleteCompanySetting = (record: GetCompanySettingForViewDto) => {
    modal.confirm({
      title: L("AreYouSure"),
      content: L("CompanySettingDeleteWarningMessage"),
      onOk: async () => {
        await companySettingsService.delete(record.companySetting.id);
        fetchData();
      },
    });
  };

    const exportToExcel = async () => {
    const columns = await companySettingsService.getCompanySettingExcelColumnsToExcel();
    const result = await companySettingsService.getCompanySettingsToExcel(
      filterText,
      columns,
      multiStoreFilter, productVariantsFilter, weightBasedProductsFilter, expiryTrackingFilter, loyaltyPointsFilter, maxOfflineAllowedDaysFilter, minOfflineAllowedDaysFilter, primaryColorFilter, 
    );
    downloadTempFile(result);
  };


  const getMenuItems = (record: GetCompanySettingForViewDto) => {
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
        setViewingCompanySetting(record);
        setViewVisible(true);
      },
    });


    if (isGranted("Pages.CompanySettings.Edit")) {
      items.push({
        key: "edit",
        label: L("Edit")!,
        onClick: () => {
          setEditingCompanySettingId(record.companySetting.id);
          setCreateVisible(true);
        },
      });
    }

    

    if (isGranted("Pages.CompanySettings.Delete")) {
      items.push({
        key: "delete",
        label: L("Delete")!,
        onClick: () => deleteCompanySetting(record),
        danger: true,
      });
    }

    return items;
  };

  const columns: ColumnsType<GetCompanySettingForViewDto> = [
    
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
      title: L("MultiStore"),
      dataIndex: ["companySetting", "multiStore"],
      key: "multiStore",
      sorter: true,
      render: (value: boolean) =>
        value ? (
          <i className="fa fa-check-circle text-success" />
        ) : (
          <i className="fa fa-times-circle text-muted" />
        ),
    },
    {
      title: L("ProductVariants"),
      dataIndex: ["companySetting", "productVariants"],
      key: "productVariants",
      sorter: true,
      render: (value: boolean) =>
        value ? (
          <i className="fa fa-check-circle text-success" />
        ) : (
          <i className="fa fa-times-circle text-muted" />
        ),
    },
    {
      title: L("WeightBasedProducts"),
      dataIndex: ["companySetting", "weightBasedProducts"],
      key: "weightBasedProducts",
      sorter: true,
      render: (value: boolean) =>
        value ? (
          <i className="fa fa-check-circle text-success" />
        ) : (
          <i className="fa fa-times-circle text-muted" />
        ),
    },
    {
      title: L("ExpiryTracking"),
      dataIndex: ["companySetting", "expiryTracking"],
      key: "expiryTracking",
      sorter: true,
      render: (value: boolean) =>
        value ? (
          <i className="fa fa-check-circle text-success" />
        ) : (
          <i className="fa fa-times-circle text-muted" />
        ),
    },
    {
      title: L("LoyaltyPoints"),
      dataIndex: ["companySetting", "loyaltyPoints"],
      key: "loyaltyPoints",
      sorter: true,
      render: (value: boolean) =>
        value ? (
          <i className="fa fa-check-circle text-success" />
        ) : (
          <i className="fa fa-times-circle text-muted" />
        ),
    },
    {
      title: L("OfflineAllowedDays"),
      dataIndex: ["companySetting", "offlineAllowedDays"],
      key: "offlineAllowedDays",
      sorter: true,
    },
    {
      title: L("PrimaryColor"),
      dataIndex: ["companySetting", "primaryColor"],
      key: "primaryColor",
      sorter: true,
    },

    
    
  ];

  return (
    <>
      <PageHeader
        title={L("CompanySettings")}
        description={L("CompanySettingsHeaderInfo")}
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
            {isGranted("Pages.CompanySettings.Create") && (
              <button
                className="btn btn-primary"
                onClick={() => {
                  setEditingCompanySettingId(undefined);
                  setCreateVisible(true);
                }}
              >
                <i className="fa fa-plus btn-md-icon"></i>
                <span className="d-none d-md-inline-block">
                  {L("CreateNewCompanySetting")}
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
                  <label className="form-label">{L("MultiStore")}</label>
                  <select
                    className="form-select"
                    value={multiStoreFilter}
                    onChange={(e) => setMultiStoreFilter(Number(e.target.value))}
                  >
                    <option value={-1}>{L("All")}</option>
                    <option value={0}>{L("False")}</option>
                    <option value={1}>{L("True")}</option>
                  </select>
                </div>
                <div className="col-md-3 mb-3">
                  <label className="form-label">{L("ProductVariants")}</label>
                  <select
                    className="form-select"
                    value={productVariantsFilter}
                    onChange={(e) => setProductVariantsFilter(Number(e.target.value))}
                  >
                    <option value={-1}>{L("All")}</option>
                    <option value={0}>{L("False")}</option>
                    <option value={1}>{L("True")}</option>
                  </select>
                </div>
                <div className="col-md-3 mb-3">
                  <label className="form-label">{L("WeightBasedProducts")}</label>
                  <select
                    className="form-select"
                    value={weightBasedProductsFilter}
                    onChange={(e) => setWeightBasedProductsFilter(Number(e.target.value))}
                  >
                    <option value={-1}>{L("All")}</option>
                    <option value={0}>{L("False")}</option>
                    <option value={1}>{L("True")}</option>
                  </select>
                </div>
                <div className="col-md-3 mb-3">
                  <label className="form-label">{L("ExpiryTracking")}</label>
                  <select
                    className="form-select"
                    value={expiryTrackingFilter}
                    onChange={(e) => setExpiryTrackingFilter(Number(e.target.value))}
                  >
                    <option value={-1}>{L("All")}</option>
                    <option value={0}>{L("False")}</option>
                    <option value={1}>{L("True")}</option>
                  </select>
                </div>
                <div className="col-md-3 mb-3">
                  <label className="form-label">{L("LoyaltyPoints")}</label>
                  <select
                    className="form-select"
                    value={loyaltyPointsFilter}
                    onChange={(e) => setLoyaltyPointsFilter(Number(e.target.value))}
                  >
                    <option value={-1}>{L("All")}</option>
                    <option value={0}>{L("False")}</option>
                    <option value={1}>{L("True")}</option>
                  </select>
                </div>
                <div className="col-md-3 mb-3">
                  <label className="form-label">{L("MinMax")} {L("OfflineAllowedDays")}</label>
                  <div className="input-group">
                    <input
                      type="number"
                      className="form-control"
                      value={minOfflineAllowedDaysFilter ?? ""}
                      onChange={(e) => setMinOfflineAllowedDaysFilter(e.target.value ? Number(e.target.value) : undefined)}
                      placeholder={L("MinValue")}
                    />
                    <input
                      type="number"
                      className="form-control"
                      value={maxOfflineAllowedDaysFilter ?? ""}
                      onChange={(e) => setMaxOfflineAllowedDaysFilter(e.target.value ? Number(e.target.value) : undefined)}
                      placeholder={L("MaxValue")}
                    />
                  </div>
                </div>
                <div className="col-md-3 mb-3">
                  <label className="form-label">{L("PrimaryColor")}</label>
                  <input
                    type="text"
                    className="form-control"
                    value={primaryColorFilter}
                    onChange={(e) => setPrimaryColorFilter(e.target.value)}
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
              rowKey={(record) => record.companySetting.id}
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

      <CreateOrEditCompanySettingModal
        visible={createVisible}
        onClose={() => {
          setCreateVisible(false);
          setEditingCompanySettingId(undefined);
        }}
        onSaved={() => fetchData()}
        companySettingId={editingCompanySettingId}
      />
      
      <ViewCompanySettingModal
        visible={viewVisible}
        onClose={() => {
          setViewVisible(false);
          setViewingCompanySetting(undefined);
        }}
        data={viewingCompanySetting}
      />
    </>
  );
};

export default CompanySettingsPage;
