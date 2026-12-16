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
import { JasperModule } from '../../../../../util/componentes/jasper/jasper.module';

@Component({
    selector: 'app-transaccion-tarjeta-caja',
    templateUrl: 'transaccionCaja.html',
    standalone: true,
    imports: [SharedModule, JasperModule, LovUsuariosComponent],
})
export class TransaccionCajaComponent extends BaseComponent implements OnInit, AfterViewInit {

    @ViewChild('formFiltros', { static: true }) formFiltros: NgForm;

    @ViewChild(LovPersonasComponent, { static: false })
    private lovPersonas: LovPersonasComponent;

    @ViewChild(LovUsuariosComponent, { static: false })
    private lovUsuarios: LovUsuariosComponent;

    @ViewChild('vista', { static: false })
    public jasper: JasperComponent;

    @ViewChild('jasperReporte', { static: false })
    public jasperReporte: JasperComponent;

    public lsucursales: SelectItem[] = [{ label: '...', value: null }];
    public lsucursales2: SelectItem[] = [];
    public lSucursalesOriginal: SelectItem[] = [];
    public lSucursales2Original: SelectItem[] = [];
    public lagenciastotal: any = [];
    public lagencias: SelectItem[] = [{ label: '...', value: null }];
    public todasLasSucursales = true;

    constructor(router: Router, appService: AppService) {
        super(router, appService, 'Abstract', 'REVERSOCAJA', false, false);
        this.componentehijo = this;
    }

    ngOnInit() {
        super.init(this.formFiltros);
        this.consultarCatalogos();
    }

    ngAfterViewInit() {
        if (this.tran != 612) {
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

        this.mfiltros.cusuario = "";
        this.mcampos.npersona = "";
        if (this.tran == 210) {
            if (!this.todasLasSucursales) {
                this.lovUsuarios.mfiltrosigual.csucursal = this.mcampos.sucinicio;
                this.lovUsuarios.mostrarSucursal = false;
            } else {
                this.lovUsuarios.mostrarSucursal = true;
                this.lovUsuarios.mfiltrosigual.csucursal = undefined;
            }
        } else {
            this.lovUsuarios.mostrarSucursal = false;
            this.lovUsuarios.mfiltrosigual.csucursal = this.appService.dtoServicios.mradicacion.csucursal;
        }
        this.lovUsuarios.consultar();
        this.lovUsuarios.showDialog();
    }

    /**Retorno de lov de usuarios. */
    fijarLovUsuariosSelec(reg: any): void {


        this.mfiltros.cusuario = reg.registro.mdatos.cusuario;
        this.mfiltros.cpersona = reg.registro.mdatos.cpersona;
        this.mcampos.npersona = reg.registro.mdatos.npersona;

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
        this.mfiltros.cusuario = "";
        this.mcampos.npersona = "";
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
        this.mfiltros.cusuario = "";
        this.mcampos.npersona = "";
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

    public descargarReporte(): void {
        this.jasper.encerar();
        this.jasper.parametros.ctransaccionmovimiento = 31;
        this.jasper.parametros.cmodulomovimiento = 4;
        this.jasper.nombreReporteJasper = '37/avance_pago_tarjeta.jasper';
        this.jasper.nombreArchivo = 'PAGO DE TARJETA CREDITO';

        // Agregar parametros
        if (this.tran == 210) {
            if (this.todasLasSucursales) {
                this.jasper.parametros.csucursalconsulta = 0;
                this.jasper.parametros.cagenciaconsulta = 0;

            } else {
                this.jasper.parametros.csucursalconsulta = this.mcampos.sucinicio;
                this.jasper.parametros.cagenciaconsulta = this.mcampos.ageinicio;
                this.jasper.parametros.nsucursalconsulta = this.obtenerNombresucursal(this.mcampos.sucinicio);
            }
        } else {
            this.jasper.parametros.csucursalconsulta = this.appService.dtoServicios.mradicacion.csucursal;
            this.jasper.parametros.cagenciaconsulta = this.appService.dtoServicios.mradicacion.cagencia;
            this.jasper.parametros.nsucursalconsulta = this.obtenerNombresucursal(this.jasper.parametros.csucursalconsulta);
        }


        if (this.mfiltros.cusuario != undefined && this.mfiltros.cusuario != "") {
            this.jasper.parametros.cusuarioconsulta = this.mfiltros.cusuario;
        } else {
            this.jasper.parametros.cusuarioconsulta = "0"
        }
        this.jasper.parametros.finicio = this.fechaToInteger(this.mfiltros.finicio);
        this.jasper.parametros.ffin = this.fechaToInteger(this.mfiltros.ffin);
        this.jasper.parametros.usd = 'USD';

        this.jasper.generaReporteCore();
    }

    public descargarReporteAvance(): void {
        this.jasperReporte.encerar();
        this.jasperReporte.parametros.ctransaccionmovimiento = 32;
        this.jasperReporte.parametros.cmodulomovimiento = 4;
        this.jasperReporte.nombreReporteJasper = '37/avance_pago_tarjeta.jasper';
        this.jasperReporte.nombreArchivo = 'AVANCE EFECTIVO TARJETA CREDITO';

        // Agregar parametros
        if (this.tran == 210) {
            if (this.todasLasSucursales) {
                this.jasperReporte.parametros.csucursalconsulta = 0;
                this.jasperReporte.parametros.cagenciaconsulta = 0;

            } else {
                this.jasperReporte.parametros.csucursalconsulta = this.mcampos.sucinicio;
                this.jasperReporte.parametros.cagenciaconsulta = this.mcampos.ageinicio;
                this.jasperReporte.parametros.nsucursalconsulta = this.obtenerNombresucursal(this.mcampos.sucinicio);
            }
        } else {
            this.jasperReporte.parametros.csucursalconsulta = this.appService.dtoServicios.mradicacion.csucursal;
            this.jasperReporte.parametros.cagenciaconsulta = this.appService.dtoServicios.mradicacion.cagencia;
            this.jasperReporte.parametros.nsucursalconsulta = this.obtenerNombresucursal(this.jasperReporte.parametros.csucursalconsulta);
        }

        if (this.mfiltros.cusuario != undefined && this.mfiltros.cusuario != "") {
            this.jasperReporte.parametros.cusuarioconsulta = this.mfiltros.cusuario;
        } else {
            this.jasperReporte.parametros.cusuarioconsulta = "0"
        }
        this.jasperReporte.parametros.finicio = this.fechaToInteger(this.mfiltros.finicio);
        this.jasperReporte.parametros.ffin = this.fechaToInteger(this.mfiltros.ffin);
        this.jasperReporte.parametros.usd = 'USD';

        this.jasperReporte.generaReporteCore();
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
}
