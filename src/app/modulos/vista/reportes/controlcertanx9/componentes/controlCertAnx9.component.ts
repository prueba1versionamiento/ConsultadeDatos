import { Component, OnInit, ViewChild } from '@angular/core';
import { Router } from '@angular/router';
import { NgForm } from '@angular/forms';
import { SelectItem } from 'primeng/api';
import { AppService } from '@cima/libreria/servicios/cima-lib-app.service';
import { BaseComponent } from '@cima/libreria/util/componentes/base.component';
import { JasperComponent } from '@cima/util/componentes/jasper/componentes/jasper.component';
import { LovPersonasComponent } from '../../../../personas/lov/personas/componentes/lov.personas.component';
import { LovUsuariosComponent } from '@cima/modulos/seguridad/lov/usuarios/componentes/lov.usuarios.component';
import { AfterViewInit } from '@angular/core';
import { SharedModule } from '@cima/util/shared/shared.module';
import { JasperModule } from '@cima/util/componentes/jasper/jasper.module';

@Component({
    selector: 'app-control-cert',
    templateUrl: 'controlCertAnx9.html',
    standalone: true,
    imports: [SharedModule, JasperModule]
})
export class ControlCertAnx9Component extends BaseComponent implements OnInit, AfterViewInit {

    @ViewChild('formFiltros', { static: true }) formFiltros: NgForm;

    @ViewChild(LovPersonasComponent, { static: false })
    private lovPersonas: LovPersonasComponent;

    @ViewChild(LovUsuariosComponent, { static: false })
    private lovUsuarios: LovUsuariosComponent;

    @ViewChild('vista', { static: false })
    public jasper: JasperComponent;

    public lsucursales: SelectItem[] = [{ label: '...', value: null }];
    public lsucursales2: SelectItem[] = [];
    public lSucursalesOriginal: SelectItem[] = [];
    public lSucursales2Original: SelectItem[] = [];
    public lagenciastotal: any = [];
    public lagencias: SelectItem[] = [{ label: '...', value: null }];
    public todasLasSucursales = true;
    public ldocumentos: SelectItem[] = [{ label: '...', value: null }];

    public capturadoc = '';
    public jasperNombreReporte = '';
    public jasperNombreArchivo = '';

    public muestraestadocta: boolean = false
    public muestradettransaccion: boolean = false;

    constructor(router: Router, appService: AppService) {
        super(router, appService, 'Abstract', 'CONTROLCERTIFICADOS', false, false);
        this.componentehijo = this;
    }

    ngOnInit() {
        super.init(this.formFiltros);
        this.consultarCatalogos();
        this.llenarTipoDocumentos();
    }

    llenarTipoDocumentos() {
        this.ldocumentos.push({ label: 'Rerefencias financieras', value: 'RF' });
        this.ldocumentos.push({ label: 'Estado de cuenta', value: 'EC' });
        this.ldocumentos.push({ label: 'Detalle de transacciones', value: 'DT' });
    }

    capturaDocumento(event: any) {
        this.jasper.parametros.tipoDocumento = event.value;
        this.defineJasper(event.value);
    }

    ngAfterViewInit() {
        if (this.tran != 616) {
            this.mcampos.finicio = this.fechaactual;
            this.mcampos.ffin = this.fechaactual;
            this.mcampos.fproceso = this.fechaactual;
        }

    }

    crearNuevo() {
    }

    actualizar() {
    }

    eliminar() {
    }

    cancelar() {
    }

    // Inicia CONSULTA *********************
    consultar() {
    }

    validaFiltrosConsulta(): boolean {
        return true;
    }

    /**Se llama automaticamente luego de ejecutar una consulta. */
    public postQuery(resp: any) {
    }

    // Fin CONSULTA *********************

    // Inicia MANTENIMIENTO *********************
    grabar(): void {
    }

    public postCommit(resp: any) {
    }


    /**Muestra lov de usuarios */
    mostrarLovUsuarios(): void {
        this.lovUsuarios.showDialog();
    }

    /**Retorno de lov de usuarios. */
    fijarLovUsuariosSelec(reg: any): void {
        if (reg.registro !== undefined) {
            this.mfiltros.cusuario = reg.registro.mdatos.cusuario;
            this.mfiltros.cpersona = reg.registro.mdatos.cpersona;
            this.mcampos.npersona = reg.registro.mdatos.npersona;
        }
    }

    consultarCatalogos(): void {
        this.encerarConsultaCatalogos();

        const consultaSucursal = super.crearConsulta('TgenSucursal', 'Y', 't.nombre', {}, {});
        consultaSucursal.cantidad = 50;
        this.addConsultaCatalogos('SUCURSAL', consultaSucursal, this.lsucursales, this.llenaListaCatalogo, 'pk.csucursal', null, false);

        const consultaAgencia = super.crearConsulta('TgenAgencia', 'Y', 't.nombre', {}, {});
        consultaAgencia.cantidad = 500;
        this.addConsultaCatalogos('AGENCIA', consultaAgencia, this.lagenciastotal, this.llenarAgenciasTodas, null, this.componentehijo);

        this.ejecutarConsultaCatalogos();
    }

    public llenarAgenciasTodas(pLista: any, pListaResp, campopk, agregaRegistroVacio = true, componente = null): any {
        componente.lagenciastotal = pListaResp;
        componente.consultar();
    }

    // Actualiza sucursal de inicio y fin.
    public actualizarTodasSucursales() {
        this.cambiarTodas();
    }

    cambiarTodas(): void {

        this.lsucursales.forEach((a, i) => {
            if (Number(a.value) === Number(this.mcampos.sucinicio)) {
                this.lsucursales[i].label = 'TODAS';
                return;
            }
        });

        while (this.lsucursales2.length > 0) {
            this.lsucursales2.pop();
        }

        this.lSucursales2Original.forEach(a => {
            this.lsucursales2.push({ label: a.label, value: a.value });
        }
        );

        this.lsucursales2.forEach((a, j) => {
            if (Number(a.value) === Number(this.mcampos.sucfin)) {
                this.lsucursales2[j].label = 'TODAS';
                return;
            }
        });
    }

    fijarListaAgencias(csucursal: any) {

        this.lagencias = [];
        this.mcampos.ageinicio = 1;
        this.lagencias.push({ label: '...', value: null });
        for (const i in this.lagenciastotal) {
            if (this.lagenciastotal.hasOwnProperty(i)) {
                const reg: any = this.lagenciastotal[i];
                if (reg !== undefined && reg.value !== null && reg.pk.csucursal === Number(csucursal)) {
                    this.lagencias.push({ label: reg.nombre, value: reg.pk.cagencia });
                }
            }
        }
    }

    hasta(): void {

        while (this.lsucursales2.length > 0) {
            this.lsucursales2.pop();
        }

        this.lsucursales.forEach((a, i) => {
            if (Number(a.value) >= Number(this.mcampos.sucinicio)) {
                this.lsucursales2.push({ label: a.label, value: a.value });
            }
        });

    }

    public defineJasper(tipoCertificado: String) {
        switch (tipoCertificado) {
            case 'RF':
                {
                    this.jasperNombreReporte = '5/controlcertificados.jasper';
                    this.jasperNombreArchivo = 'CONTROL_EMISION_CERTIFICADOS';
                    this.jasper.parametros.tdocumento = '';
                    break;
                }
            case 'EC': {
                this.jasperNombreReporte = '5/controlcertificados_detalle.jasper';
                this.jasperNombreArchivo = 'CONTROL_EMISION_CERTIFICADOS_DETALLE';
                this.jasper.parametros.tdocumento = '2';
                break;
            }
            case 'DT': {
                this.jasperNombreReporte = '5/controlcertificados_detalle.jasper';
                this.jasperNombreArchivo = 'CONTROL_EMISION_CERTIFICADOS_DETALLE';
                this.jasper.parametros.tdocumento = '3';
                break;
            }
        }
    }

    public descargarReporte(): void {
        if (this.jasper.parametros.tipoDocumento == undefined || this.jasper.parametros.tipoDocumento == null) {
            this.jasper.nombreReporteJasper = '5/controlcertificados.jasper';
            this.jasper.nombreArchivo = 'CONTROL_EMISION_CERTIFICADOS';
        } else {
            this.jasper.nombreReporteJasper = this.jasperNombreReporte;
            this.jasper.nombreArchivo = this.jasperNombreArchivo;
        }

        // Agregar parametros
        if (this.tran === 636) {
            if (this.mcampos.sucinicio != undefined && this.mcampos.sucinicio != null) {
                this.jasper.parametros.csucursalope = this.mcampos.sucinicio;
                this.jasper.parametros.nombreusuario = this.appService.dtoServicios.mradicacion['np'];
                this.jasper.parametros.nombrerol = this.appService.nrol;
            } else {
                this.jasper.parametros.csucursalope = 0;
                this.jasper.parametros.nombreusuario = this.appService.dtoServicios.mradicacion['np'];
                this.jasper.parametros.nombrerol = this.appService.nrol;
            }
            if (this.mcampos.ageinicio != undefined && this.mcampos.ageinicio != null) {
                this.jasper.parametros.cagenciaope = this.mcampos.ageinicio;
            } else {
                this.jasper.parametros.cagenciaope = 0;
            }
        } else {
            this.jasper.parametros.csucursalope = this.appService.dtoServicios.mradicacion.csucursal;
            this.jasper.parametros.cagenciaope = this.appService.dtoServicios.mradicacion.cagencia;
            if (this.tran === 643) {
                this.jasper.parametros.nombreusuario = this.appService.dtoServicios.mradicacion['np'];
                this.jasper.parametros.nombrerol = this.appService.nrol;
            } else {
                this.jasper.parametros.nombreusuario = '0';
            }
        }
        this.jasper.parametros.finicio = this.fechaToInteger(this.mfiltros.finicio);
        this.jasper.parametros.ffin = this.fechaToInteger(this.mfiltros.ffin);
        this.jasper.generaReporteCore();
    }
}
