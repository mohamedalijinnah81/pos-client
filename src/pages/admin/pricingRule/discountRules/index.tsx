import React, { useCallback, useEffect, useState } from "react";
import { Dropdown, Table, App } from "antd";
import type { ColumnsType } from "antd/es/table";
import { useNavigate } from "react-router-dom";
import { usePermissions } from "@/hooks/usePermissions";
import PageHeader from "@/pages/admin/components/common/PageHeader";
import { downloadTempFile } from "@/lib/file-download-helper";
import {
  DiscountRuleDto,
  GetDiscountRuleForViewDto,
  DiscountRulesServiceProxy,
  FileDto,
} from "@api/generated/service-proxies";
import { useDataTable } from "@/hooks/useDataTable";
import CreateOrEditDiscountRuleModal from "./components/CreateOrEditDiscountRuleModal";
import ViewDiscountRuleModal from "./components/ViewDiscountRuleModal";
import { useServiceProxy } from "@/api/service-proxy-factory";
import L from "@/lib/L";
import { useTheme } from "@/hooks/useTheme";

const DiscountRulesPage: React.FC = () => {
  const { isGranted } = usePermissions();
  const navigate = useNavigate();
  const discountRulesService = useServiceProxy(DiscountRulesServiceProxy, []);
  const { containerClass } = useTheme();
  const { modal } = App.useApp();

  const [filterText, setFilterText] = useState("");
    const [codeFilter, setCodeFilter] = useState("");
  const [typeFilter, setTypeFilter] = useState<number>(-1);
  const [minValueFilter, setMinValueFilter] = useState<number | undefined>(undefined);
  const [maxValueFilter, setMaxValueFilter] = useState<number | undefined>(undefined);
  const [minMinOrderAmtFilter, setMinMinOrderAmtFilter] = useState<number | undefined>(undefined);
  const [maxMinOrderAmtFilter, setMaxMinOrderAmtFilter] = useState<number | undefined>(undefined);

  
  const [advancedFiltersAreShown, setAdvancedFiltersAreShown] = useState(false);

  const [createVisible, setCreateVisible] = useState(false);
  const [editingDiscountRuleId, setEditingDiscountRuleId] = useState<number | undefined>();
    const [viewVisible, setViewVisible] = useState(false);
  const [viewingDiscountRule, setViewingDiscountRule] = useState<GetDiscountRuleForViewDto | undefined>();
  
  

  const fetchFn = useCallback(
    (skipCount: number, maxResultCount: number, sorting: string) => {
      return discountRulesService.getAll(
        filterText,
        codeFilter, typeFilter, maxValueFilter, minValueFilter, maxMinOrderAmtFilter, minMinOrderAmtFilter, sorting,
        skipCount,
        maxResultCount
      );
    },
    [filterText, codeFilter, typeFilter, minValueFilter, maxValueFilter, minMinOrderAmtFilter, maxMinOrderAmtFilter, discountRulesService],
  );

  const { records, loading, pagination, handleTableChange, fetchData } =
    useDataTable<GetDiscountRuleForViewDto>(fetchFn);

  useEffect(() => {
    fetchData();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const deleteDiscountRule = (record: GetDiscountRuleForViewDto) => {
    modal.confirm({
      title: L("AreYouSure"),
      content: L("DiscountRuleDeleteWarningMessage"),
      onOk: async () => {
        await discountRulesService.delete(record.discountRule.id);
        fetchData();
      },
    });
  };

    const exportToExcel = async () => {
    const columns = await discountRulesService.getDiscountRuleExcelColumnsToExcel();
    const result = await discountRulesService.getDiscountRulesToExcel(
      filterText,
      columns,
      codeFilter, typeFilter, maxValueFilter, minValueFilter, maxMinOrderAmtFilter, minMinOrderAmtFilter, 
    );
    downloadTempFile(result);
  };


  const getMenuItems = (record: GetDiscountRuleForViewDto) => {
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
        setViewingDiscountRule(record);
        setViewVisible(true);
      },
    });


    if (isGranted("Pages.DiscountRules.Edit")) {
      items.push({
        key: "edit",
        label: L("Edit")!,
        onClick: () => {
          setEditingDiscountRuleId(record.discountRule.id);
          setCreateVisible(true);
        },
      });
    }

    

    if (isGranted("Pages.DiscountRules.Delete")) {
      items.push({
        key: "delete",
        label: L("Delete")!,
        onClick: () => deleteDiscountRule(record),
        danger: true,
      });
    }

    return items;
  };

  const columns: ColumnsType<GetDiscountRuleForViewDto> = [
    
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
      title: L("Code"),
      dataIndex: ["discountRule", "code"],
      key: "code",
      sorter: true,
    },
    {
      title: L("Type"),
      dataIndex: ["discountRule", "type"],
      key: "type",
      sorter: true,
      render: (value: number) => value,
    },
    {
      title: L("Value"),
      dataIndex: ["discountRule", "value"],
      key: "value",
      sorter: true,
    },
    {
      title: L("MinOrderAmt"),
      dataIndex: ["discountRule", "minOrderAmt"],
      key: "minOrderAmt",
      sorter: true,
    },

    
    
  ];

  return (
    <>
      <PageHeader
        title={L("DiscountRules")}
        description={L("DiscountRulesHeaderInfo")}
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
            {isGranted("Pages.DiscountRules.Create") && (
              <button
                className="btn btn-primary"
                onClick={() => {
                  setEditingDiscountRuleId(undefined);
                  setCreateVisible(true);
                }}
              >
                <i className="fa fa-plus btn-md-icon"></i>
                <span className="d-none d-md-inline-block">
                  {L("CreateNewDiscountRule")}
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
                  <label className="form-label">{L("Code")}</label>
                  <input
                    type="text"
                    className="form-control"
                    value={codeFilter}
                    onChange={(e) => setCodeFilter(e.target.value)}
                    onKeyDown={(e) => e.key === "Enter" && fetchData()}
                  />
                </div>
                <div className="col-md-3 mb-3">
                  <label className="form-label">{L("Type")}</label>
                  <select
                    className="form-select"
                    value={typeFilter}
                    onChange={(e) => setTypeFilter(Number(e.target.value))}
                  >
                    <option value={-1}>{L("All")}</option>
                                        <option value={0}>{L("Flat")}</option>

                    <option value={1}>{L("Percentage")}</option>


                  </select>
                </div>
                <div className="col-md-3 mb-3">
                  <label className="form-label">{L("MinMax")} {L("Value")}</label>
                  <div className="input-group">
                    <input
                      type="number"
                      className="form-control"
                      value={minValueFilter ?? ""}
                      onChange={(e) => setMinValueFilter(e.target.value ? Number(e.target.value) : undefined)}
                      placeholder={L("MinValue")}
                    />
                    <input
                      type="number"
                      className="form-control"
                      value={maxValueFilter ?? ""}
                      onChange={(e) => setMaxValueFilter(e.target.value ? Number(e.target.value) : undefined)}
                      placeholder={L("MaxValue")}
                    />
                  </div>
                </div>
                <div className="col-md-3 mb-3">
                  <label className="form-label">{L("MinMax")} {L("MinOrderAmt")}</label>
                  <div className="input-group">
                    <input
                      type="number"
                      className="form-control"
                      value={minMinOrderAmtFilter ?? ""}
                      onChange={(e) => setMinMinOrderAmtFilter(e.target.value ? Number(e.target.value) : undefined)}
                      placeholder={L("MinValue")}
                    />
                    <input
                      type="number"
                      className="form-control"
                      value={maxMinOrderAmtFilter ?? ""}
                      onChange={(e) => setMaxMinOrderAmtFilter(e.target.value ? Number(e.target.value) : undefined)}
                      placeholder={L("MaxValue")}
                    />
                  </div>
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
              rowKey={(record) => record.discountRule.id}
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

      <CreateOrEditDiscountRuleModal
        visible={createVisible}
        onClose={() => {
          setCreateVisible(false);
          setEditingDiscountRuleId(undefined);
        }}
        onSaved={() => fetchData()}
        discountRuleId={editingDiscountRuleId}
      />
      
      <ViewDiscountRuleModal
        visible={viewVisible}
        onClose={() => {
          setViewVisible(false);
          setViewingDiscountRule(undefined);
        }}
        data={viewingDiscountRule}
      />
    </>
  );
};

export default DiscountRulesPage;
