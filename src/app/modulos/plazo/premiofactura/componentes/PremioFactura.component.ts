import { Component, OnInit, ViewChild } from '@angular/core';
import { Router } from '@angular/router';
import { NgForm } from '@angular/forms';
import { SelectItem } from 'primeng/api';
import { AppService } from '@cima/libreria/servicios/cima-lib-app.service';
import { Consulta } from '@cima/libreria/servicios/cima-lib-dto.component';
import { BaseComponent } from '@cima/libreria/util/componentes/base.component';
import { SharedModule } from '@cima/util/shared/shared.module';
import { LovProveedorComponent } from '@cima/modulos/proveedores/lov/proveedor/componentes/lov.proveedor.component';


@Component({
    selector: 'app-premio-factura',
    templateUrl: 'PremioFactura.html',
    standalone: true,
    imports: [SharedModule, LovProveedorComponent]
})
export class PremioFacturaComponent extends BaseComponent implements OnInit {

    @ViewChild('formFiltros', { static: true }) formFiltros: NgForm;

    @ViewChild(LovProveedorComponent, { static: false })
    private lovProveedores: LovProveedorComponent;

    public lsucursales: SelectItem[] = [{ label: '...', value: null }];

    public lagencias: SelectItem[] = [{ label: '...', value: null }];

    public lagenciastotal: SelectItem[] = [{ label: '...', value: null }];

    public permitirTodo = false;
    public permitirAgencia = false;
    modalfactura = false;
    seleccionartodo = false;


    constructor(router: Router, appService: AppService) {
        super(router, appService, 'TplaPremio', 'PREMIO', true, false);
        this.componentehijo = this;
    }

    ngOnInit() {
        super.init(this.formFiltros);
        this.consultarCatalogos();
        this.mfiltros.csucursal = this.appService.dtoServicios.mradicacion.csucursal;
        this.mfiltros.cagencia = this.appService.dtoServicios.mradicacion.cagencia;
    }
    formatofechaMilisegundos(fechamilisegundos) {

        return this.formatDate(new Date(fechamilisegundos));
    }

    padTo2Digits(num) {
        return num.toString().padStart(2, '0');
    }

    formatDate(date) {
        return (
            [
                date.getFullYear(),
                this.padTo2Digits(date.getMonth() + 1),
                this.padTo2Digits(date.getDate()),
            ].join('-') +
            ' ' +
            [
                this.padTo2Digits(date.getHours()),
                this.padTo2Digits(date.getMinutes()),
                this.padTo2Digits(date.getSeconds()),
            ].join(':')
        );
    }

    crearNuevo() {
    }

    actualizar() {
        super.actualizar();
    }

    eliminar() {
        super.eliminar();
    }

    cancelar() {
        super.cancelar();
    }

    // Inicia CONSULTA *********************
    consultar() {
        if (this.mfiltros.finicio != null && this.mfiltros.finicio !== undefined && this.mfiltros.ffin != null && this.mfiltros.ffin !== undefined) {
            this.crearDtoConsulta();
            super.consultar();
        } else {
            this.mostrarMensajeError("SELECCIONE LOS RANGOS DE FECHA")
        }
    }

    validaFiltrosConsulta(): boolean {
        return true;
    }

    public crearDtoConsulta(): Consulta {
        this.seleccionartodo = false;
        this.mfiltrosesp = {
            "t.cestatus = ": "'ENT'",
            "t.numerofactura": " is  null ",
            "t.fentrega  between ": this.mfiltros.finicio.getTime() + " and " + this.mfiltros.ffin.getTime()
        }

        if (this.mfiltros.csucursal != null && this.mfiltros.csucursal !== undefined) {
            this.mfiltrosesp["t.csucursal  = "] = this.mfiltros.csucursal;
            this.mfiltrosesp["t.cagencia  = "] = this.mfiltros.cagencia;
        }

        if (this.mfiltros.cpersona != null && this.mfiltros.cpersona !== undefined) {
            this.mfiltrosesp["t.cpersonaproveedor  = "] = this.mfiltros.cpersona;
        }


        const consulta = super.crearConsulta(this.entityBean, 'Y', 't.fentrega', null, this.mfiltrosesp);
        consulta.addSubquery('TplaOperacion', 'monto', 'montodpf', 'i.pk = t.pk.coperacion');
        consulta.addSubquery('TplaPremioEstatus', 'nombre', 'estadopremio', 'i.pk = t.cestatus');
        consulta.addSubquery('TperPersonaDetalle', 'nombre', 'nombreproveedor', 'i.pk.cpersona = t.cpersonaproveedor');
        consulta.addSubquery('TgenSucursal', 'nombre', 'nombresucursal', 'i.pk.csucursal = t.csucursal');
        consulta.cantidad = 5000;
        /* consulta.addSubquery('TgenPais', 'nombre', 'npais', 'i.pk = t.cpais');
         consulta.addSubquery('TgenProvincia', 'nombre', 'nprovincia', 'i.pk.cpais = t.cpais and i.pk.cpprovincia=t.cpprovincia');
         consulta.addSubquery('TgenCanton', 'nombre', 'ncanton', 'i.pk.cpais = t.cpais and i.pk.cpprovincia=t.cpprovincia and i.pk.ccanton=t.ccanton');
         consulta.addSubquery('TgenParroquia', 'nombre', 'nparroquia', 'i.pk.cpais = t.cpais and i.pk.cpprovincia=t.cpprovincia and i.pk.ccanton=t.ccanton and i.pk.cparroquia=t.cparroquia');
         consulta.addSubquery('TgenCiudad', 'nombre', 'nciudad', 'i.pk.cpais = t.cpais and i.pk.cpprovincia=t.cpprovincia and i.pk.ccanton=t.ccanton and i.pk.cciudad=t.cciudad');*/
        this.addConsulta(consulta);
        return consulta;
    }

    /**Se llama automaticamente luego de ejecutar una consulta. */
    public postQuery(resp: any) {
        if (resp.cod == 'OK') {

            if (typeof (resp.REPORTEPERMITIRAGENCIA) != "undefined") {
                let rolesAccionesAgencia = resp.REPORTEPERMITIRAGENCIA.texto != null ? resp.REPORTEPERMITIRAGENCIA.texto : "";
                let listaRolesPermitidosAgencia = rolesAccionesAgencia.split(",");
                listaRolesPermitidosAgencia.forEach(rol => {
                    if (rol == this.appService.crol) {
                        this.permitirAgencia = true;
                    }
                });
            }

            if (typeof (resp.REPORTEPERMITIRTODO) != "undefined") {
                let rolesAccionesTodo = resp.REPORTEPERMITIRTODO.texto != null ? resp.REPORTEPERMITIRTODO.texto : "";
                let listaRolesPermitidosTodo = rolesAccionesTodo.split(",");
                listaRolesPermitidosTodo.forEach(rol => {
                    if (rol == this.appService.crol) {
                        this.permitirTodo = true;
                    }
                });
            }

            if (typeof (resp.PREMIO) != "undefined") {
                this.lregistros = resp.PREMIO
            }
        }

        super.postQueryEntityBean(resp);
        this.agregarcheck(this.seleccionartodo);
    }

    agregarcheck(check: boolean) {
        this.lregistros.forEach(registroaux => {
            registroaux.mdatos.seleccionado = check;
        });
    }


    // Fin CONSULTA *********************

    // Inicia MANTENIMIENTO *********************
    grabar(): void {
        if (this.lregistros.length == 0) {

            this.mostrarMensajeError("NO EXISTEN REGISTROS DE PREMIOS")
            return;
        }
        if (this.mcampos.numerofactura != null && this.mcampos.numerofactura != undefined && this.mcampos.numerofactura != "") {

            let listapremiosSeleccionados = this.lregistros.filter(premio => premio.mdatos.seleccionado);
            if (listapremiosSeleccionados == 0) {
                this.mostrarMensajeError("SELECCIONE AL MENOS UN PREMIO PARA ASIGNAR SU FACTURA ");
                return;
            }
            this.listaRegistroactualizar();
            this.lmantenimiento = []; // Encerar Mantenimiento
            this.crearDtoMantenimiento();


            super.grabar();
        } else {
            this.mostrarMensajeError("INGRESE LA NUMERACIÓN DE FACTURA");
        }

    }

    listaRegistroactualizar() {

        this.lregistros.forEach(registroaux => {
            if (registroaux.mdatos.seleccionado != null && registroaux.mdatos.seleccionado != undefined && registroaux.mdatos.seleccionado) {
                this.selectRegistro(registroaux)
                this.registro.actualizar = true;
                this.registro.numerofactura = this.mcampos.numerofactura;
                this.registro.cusuariofactura = this.appService.dtoServicios.mradicacion.cusuario;
                this.registro.fasignacionfactura = this.fechaactual;
                super.actualizar();
            }
        });
        this.modalfactura = false;


        //this.fechaISO8601ToStringFull(this.fechaToString(new Date("")))
    }

    obtenerfechaMilisegundos(fechamilisegundos) {
        return this.fechaISO8601ToStringFull(this.fechaToString(new Date(fechamilisegundos)))
    }

    actualizarRegistroFactura() {
        this.lregistros.forEach(registroaux => {

            this.selectRegistro(registroaux)
            this.registro.actualizar = true;
            this.registro.numerofactura = this.mcampos.numerofactura;
            super.actualizar();
        });
        this.modalfactura = false;
    }

    public crearDtoMantenimiento() {
        const mantenimiento = super.getMantenimiento(1);
        mantenimiento.del = [];
        mantenimiento.upd = mantenimiento.upd.filter(premio => premio.mdatos.seleccionado);
        super.addMantenimientoPorAlias(this.alias, mantenimiento);
    }

    public postCommit(resp: any) {
    }

    public cambiarSucursal(event: any) {
        this.fijarListaAgencias(Number(event.value));
    }

    public cambiarAgencia(event: any) {
        this.consultar();
    }


    fijarListaAgencias(csucursal: any) {
        this.lagencias = [];
        if (this.mfiltros.csucursal != undefined && this.mfiltros.csucursal != null)
            this.mfiltros.cagencia = 1;
        else
            this.mfiltros.cagencia = null;
        this.lagencias.push({ label: '...', value: null });
        for (const i in this.lagenciastotal) {
            if (this.lagenciastotal.hasOwnProperty(i)) {
                const reg: any = this.lagenciastotal[i];
                if (reg !== undefined && reg.value !== '' && reg.value !== null && reg.value.csucursal === Number(csucursal)) {
                    this.lagencias.push({ label: reg.label, value: reg.value.cagencia });
                }
            }
        }
        this.mfiltros.cagencia = this.lagencias[1].value;
        //  this.consultar();
    }

    consultarCatalogos(): void {
        this.encerarConsultaCatalogos();
        const consultaSucursal = super.crearConsulta('TgenSucursal', 'Y', 't.nombre', {}, {});
        consultaSucursal.cantidad = 100;
        this.addConsultaCatalogos('SUCURSAL', consultaSucursal, this.lsucursales, super.llenaListaCatalogo, 'pk.csucursal');
        const consultaAgencia = super.crearConsulta('TgenAgencia', 'Y', 't.nombre', {}, {});
        consultaAgencia.cantidad = 100;
        this.addConsultaCatalogos('AGENCIA', consultaAgencia, this.lagenciastotal, super.llenaListaCatalogo);
        this.ejecutarConsultaCatalogos();

        const mfiltroparametrosReporteTodo = {};
        mfiltroparametrosReporteTodo['pk.codigo'] = 'REPORTEPERMITIRTODO';
        const consultaParamReporteTodo = super.crearConsulta('TplaParametros', 'N', 't.pk', mfiltroparametrosReporteTodo, null);
        this.addConsultaPorAlias('REPORTEPERMITIRTODO', consultaParamReporteTodo);

        const mfiltroparametrosReporteAgencia = {};
        mfiltroparametrosReporteAgencia['pk.codigo'] = 'REPORTEPERMITIRAGENCIA';
        const consultaParamReporteAgencia = super.crearConsulta('TplaParametros', 'N', 't.pk', mfiltroparametrosReporteAgencia, null);
        this.addConsultaPorAlias('REPORTEPERMITIRAGENCIA', consultaParamReporteAgencia);
        super.consultar();
    }

    /**Muestra lov de personas */
    mostrarLovPreoveedores(): void {
        this.lovProveedores.showDialog();
    }

    FijarlovProveedor(reg: any) {
        this.mfiltros.cpersona = reg.registro.cpersona;
        this.mcampos.npersona = reg.registro.nombre;
    }

    private obtenerNombresucursal(csucursal: number): string {
        let nombresucursal = "";
        this.lsucursales.forEach(sucursal => {
            if (sucursal.value == csucursal) {
                nombresucursal = sucursal.label;
            }
        });
        return nombresucursal;
    }

    mostrarModalFactura() {
        if (this.lregistros.length > 0) {
            this.modalfactura = true;
        }
        else {
            this.mostrarMensajeError("NO EXISTEN REGISTROS DE PREMIOS, CONSULTE ANTES DE ASIGNAR LA FACTURA")
        }
    }
}
