import { Component, OnInit, ViewChild } from '@angular/core';
import { Router } from '@angular/router';
import { NgForm } from '@angular/forms';
import { AppService } from '@cima/libreria/servicios/cima-lib-app.service';
import { BaseComponent } from '@cima/libreria/util/componentes/base.component';
import { JasperComponent } from '@cima/util/componentes/jasper/componentes/jasper.component';
import { LovPersonasComponent } from '../../../conozcaempleado/lov/personas/componentes/lov.personas.component';
import { SelectItem } from 'primeng/api';
import { SharedModule } from '@cima/util/shared/shared.module';
import { JasperModule } from '@cima/util/componentes/jasper/jasper.module';

@Component({
    selector: 'app-variacion-patrimonial-consolidado',
    templateUrl: 'variacionPatrimonialConolidado.html',
    standalone: true,
    imports: [SharedModule, JasperModule, LovPersonasComponent],
})
export class VariacionPatrimonialConolidadoComponent extends BaseComponent implements OnInit {

    @ViewChild(LovPersonasComponent, { static: true })
    private lovPersonas: LovPersonasComponent;

    @ViewChild('formFiltros', { static: true }) formFiltros: NgForm;

    @ViewChild('funcvinculados', { static: false })
    public jasper: JasperComponent;

    anioactual = new Date().getFullYear();
    minYear: Date = new Date(this.anioactual - 100, 0, 1);
    maxYear: Date = new Date(this.anioactual, 11, 31);

    public lsucursales: SelectItem[] = [{ label: '...', value: null }];
    public larea: SelectItem[] = [{ label: '...', value: null }];
    public lcargo: SelectItem[] = [{ label: '...', value: null }];
    public lgenero: SelectItem[] = [{ label: '...', value: null }];

    constructor(router: Router, appService: AppService) {
        super(router, appService, 'Abstract', 'VARIACIONPATRIMONIAL', false, false);
        this.componentehijo = this;
    }




    ngOnInit() {
        super.init(this.formFiltros);
        this.llenarGenero();
        this.consultarCatalogos();
    }

    ngAfterViewInit() {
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


    public descargarReporte(): void {

        if (!this.estaVacio(this.mcampos.fhasta)) {
            let fechaHast = this.fechaToInteger(this.mcampos.fhasta)
            const anio = Math.floor(fechaHast / 10000);
            this.jasper.encerar();
            this.jasper.nombreReporteJasper = '14/variacion_patrimonial_completo.jasper';
            this.jasper.nombreArchivo = 'REPORTE_VARIACION_PATRIMONIAL_CONSOLIDADO';
            // Agregar parametros

            this.jasper.parametros.anio_hasta = anio;
            this.jasper.parametros.anio_desde = anio - 1;

            if (this.estaVacio(this.mcampos.sucursal)) {
                delete this.jasper.parametros.csucursal_select;
            } else {
                this.jasper.parametros.csucursal_select = this.mcampos.sucursal;
            }

            if (this.estaVacio(this.mcampos.cpersona)) {
                delete this.jasper.parametros.cempleado;
            } else {
                this.jasper.parametros.cempleado = this.mcampos.cpersona;
            }


            if (this.estaVacio(this.mcampos.carea)) {
                delete this.jasper.parametros.carea;
            } else {
                this.jasper.parametros.carea = this.mcampos.carea;
            }

            if (this.estaVacio(this.mcampos.ccargo)) {
                delete this.jasper.parametros.ccargo;
            } else {
                this.jasper.parametros.ccargo = this.mcampos.ccargo;
            }

            if (this.estaVacio(this.mcampos.cgenero)) {
                delete this.jasper.parametros.cgenero;
            } else {
                this.jasper.parametros.cgenero = this.mcampos.cgenero;
            }


            if (this.estaVacio(this.mcampos.fingreso)) {
                delete this.jasper.parametros.fechaingreso;
            } else {
                this.jasper.parametros.fechaingreso = this.fechaToInteger(this.mcampos.fingreso);
            }


            if (this.estaVacio(this.mcampos.edad)) {
                delete this.jasper.parametros.fnacimiento;
            } else {
                let anio = this.anioactual - this.mcampos.edad;
                const fechaSeleccionada = new Date();
                fechaSeleccionada.setFullYear(anio);
                this.jasper.parametros.fnacimiento = fechaSeleccionada;
            }



            this.jasper.generaReporteCore();
        } else {
            this.mostrarMensajeError('SELECCIONE UNA FECHA DE CORTE')
        }

    }


    /**Muestra lov de personas */
    mostrarLovPersonas(): void {
        this.lovPersonas.mfiltros.tipodepersona = 'N';
        this.lovPersonas.showDialog();
    }


    /**Retorno de lov de personas. */
    fijarLovPersonasSelec(reg: any): void {
        if (reg.registro !== undefined) {
            this.mcampos.cpersona = reg.registro.cpersona;
            this.mcampos.npersona = reg.registro.nombre;
            this.mcampos.cpersona = reg.registro.cpersona;
            this.consultar();
        }
    }


    consultarCatalogos(): void {
        this.encerarConsultaCatalogos();

        const consultaSucursal = super.crearConsulta('TgenSucursal', 'Y', 't.nombre', {}, {});
        consultaSucursal.cantidad = 50;
        this.addConsultaCatalogos('SUCURSAL', consultaSucursal, this.lsucursales, super.llenaListaCatalogo, 'pk.csucursal');

        let filtro: any = {};
        filtro.activo = 1;

        const consultaArea = super.crearConsulta('TgenArea', 'Y', 't.nombre', filtro, {});
        consultaArea.cantidad = 1000;
        this.addConsultaCatalogos('AREA', consultaArea, this.larea, super.llenaListaCatalogo, 'pk.carea');

        this.ejecutarConsultaCatalogos();
        super.consultar();
    }

    onChangeCarea() {
        this.mcampos.ccargo = null;
        if (!this.estaVacio(this.mcampos.carea)) {
            this.consultarCatalogoCargo();
        }
    }


    consultarCatalogoCargo() {
        this.encerarConsultaCatalogos();

        let filtro: any = {};
        filtro.pk_carea = this.mcampos.carea;

        const consultaCargo = super.crearConsulta('TgenCargo', 'Y', 't.nombre', filtro, {});
        consultaCargo.cantidad = 50;
        this.addConsultaCatalogos('CARGO', consultaCargo, this.lcargo, super.llenaListaCatalogo, 'pk.ccargo');

        this.ejecutarConsultaCatalogos();
        super.consultar();
    }


    validarArea(): boolean {
        if (this.estaVacio(this.mcampos.carea)) {
            return true;
        } else {
            return false;
        }
    }

    llenarGenero() {
        this.lgenero = [];
        this.lgenero.push({ label: '...', value: null });
        this.lgenero.push({ label: 'MASCULINO', value: 'M' });
        this.lgenero.push({ label: 'FEMENINO', value: 'F' });
    }

}
