import { LovUsuariosComponent } from '@cima/modulos/seguridad/lov/usuarios/componentes/lov.usuarios.component';
import { Component, OnInit, ViewChild } from '@angular/core';
import { Router } from '@angular/router';
import { NgForm } from '@angular/forms';
import { SelectItem } from 'primeng/api';
import { AppService } from '@cima/libreria/servicios/cima-lib-app.service';
import { BaseComponent } from '@cima/libreria/util/componentes/base.component';
import { JasperComponent } from '@cima/util/componentes/jasper/componentes/jasper.component';
import { LovPersonasComponent } from '../../../../personas/lov/personas/componentes/lov.personas.component';
import { SharedModule } from '@cima/util/shared/shared.module';
import { JasperModule } from '../../../../../util/componentes/jasper/jasper.module';

@Component({
    selector: 'app-premio-entregado',
    templateUrl: 'PremioEntregado.html',
    standalone: true,
    imports: [SharedModule, JasperModule, LovUsuariosComponent],
})
export class PremioEntregadoComponent extends BaseComponent implements OnInit {
    @ViewChild(LovUsuariosComponent, { static: false })
    private lovUsuarios: LovUsuariosComponent;

    @ViewChild('formFiltros', { static: true }) formFiltros: NgForm;

    @ViewChild(LovPersonasComponent, { static: false })
    private lovPersonas: LovPersonasComponent;

    @ViewChild('plazo', { static: false })
    public jasper: JasperComponent;

    public lsucursales: SelectItem[] = [{ label: '...', value: null }];

    public lagencias: SelectItem[] = [{ label: '...', value: null }];

    public lagenciastotal: SelectItem[] = [{ label: '...', value: null }];

    constructor(router: Router, appService: AppService) {
        super(router, appService, 'Abstract', 'OPECONCEDIDAS', false, false);
        this.componentehijo = this;
    }

    ngOnInit() {
        super.init(this.formFiltros);
        this.consultarCatalogos();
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
        if (resp.cod == 'OK') {
        }

    }

    // Fin CONSULTA *********************

    // Inicia MANTENIMIENTO *********************
    grabar(): void {
    }

    public postCommit(resp: any) {
    }

    /**Muestra lov de personas */
    mostrarLovPersona(): void {
        this.lovPersonas.showDialog();
    }

    /**Retorno de lov de personas. */
    fijarLovPersonaSelec(reg: any): void {
        if (reg.registro !== undefined) {
            this.mfiltros.cpersona = reg.registro.cpersona;
            this.mcampos.npersona = reg.registro.nombre;
        }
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
        this.consultar();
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

    public descargarReporte(): void {
        this.jasper.nombreReporteJasper = '6/PremioEntreFecha.jasper';
        this.jasper.nombreArchivo = 'PREMIOS_ENTREGADOS';
        // Agregar parametros
        this.jasper.parametros.fdesde = this.fechaToInteger(this.mfiltros.finicio);
        this.jasper.parametros.fhasta = this.fechaToInteger(this.mfiltros.ffin);
        this.jasper.parametros.fechareporte = this.appService.dtoServicios.mradicacion.ftrabajo;
        //if (this.permitirTodo) {
        if (this.tran === 74) {
            this.jasper.parametros.nasesor = this.mcampos.npersona;
            if (this.mfiltros.csucursal) {
                this.jasper.parametros.csucursaloperacion = this.mfiltros.csucursal;
                this.jasper.parametros.nsucursaloperacion = this.obtenerNombresucursal(this.mfiltros.csucursal);
                this.jasper.parametros.cagenciaoperacion = this.mfiltros.cagencia;
            } else {
                this.jasper.parametros.csucursaloperacion = 0;
                this.jasper.parametros.cagenciaoperacion = 0
            }
            if (this.mcampos.cpersona) {
                this.jasper.parametros.cpersonaejecutivo = this.mcampos.cpersona;
            } else {
                this.jasper.parametros.cpersonaejecutivo = 0;
            }
        } else if (this.tran === 374) {
            if (this.mcampos.cpersona) {
                this.jasper.parametros.cpersonaejecutivo = this.mcampos.cpersona;
            } else {
                this.jasper.parametros.cpersonaejecutivo = 0;
            }
            this.jasper.parametros.csucursaloperacion = this.appService.dtoServicios.mradicacion.csucursal;
            this.jasper.parametros.nsucursaloperacion = this.obtenerNombresucursal(this.appService.dtoServicios.mradicacion.csucursal);
            this.jasper.parametros.cagenciaoperacion = this.appService.dtoServicios.mradicacion.cagencia;
        } else {
            this.jasper.parametros.cpersonaejecutivo = this.appService.dtoServicios.mradicacion['cp'];
            this.jasper.parametros.nasesor = this.appService.dtoServicios.mradicacion.np;
            this.jasper.parametros.csucursaloperacion = this.appService.dtoServicios.mradicacion.csucursal;
            this.jasper.parametros.nsucursaloperacion = this.obtenerNombresucursal(this.appService.dtoServicios.mradicacion.csucursal);
            this.jasper.parametros.cagenciaoperacion = this.appService.dtoServicios.mradicacion.cagencia;
        }
        this.jasper.generaReporteCore();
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

    fijarLovUsuariosSelec(reg: any): void {
        if (reg.registro !== undefined) {
            this.mcampos.cusuario = reg.registro.mdatos.cusuario;
            this.mcampos.cpersona = reg.registro.mdatos.cpersona;
            this.mcampos.npersona = reg.registro.mdatos.npersona;
        }
    }

    mostrarLovUsuarios(): void {
        this.lovUsuarios.showDialog();
    }


}
