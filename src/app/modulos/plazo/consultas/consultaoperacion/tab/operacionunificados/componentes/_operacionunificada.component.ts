import { Component, OnInit, AfterViewInit, ViewChild, Input } from '@angular/core';
import { Router } from '@angular/router';
import { NgForm } from '@angular/forms';
import { AppService } from '@cima/libreria/servicios/cima-lib-app.service';
import { Consulta } from '@cima/libreria/servicios/cima-lib-dto.component';
import { BaseComponent } from '@cima/libreria/util/componentes/base.component';
import { AccionesEditarComponent } from '../../../../../../../util/shared/componentes/accionesEditar.componente';
import { environment } from 'src/environments/environment';
import { SharedModule } from '@cima/util/shared/shared.module';
@Component({
    selector: 'app-operacion-unificada',
    templateUrl: '_operacionunificada.html',
    standalone: true,
    imports: [SharedModule]
})
export class OperacionUnificadaComponent extends BaseComponent implements OnInit, AfterViewInit {

    @ViewChild('formFiltros', { static: true }) formFiltros: NgForm;

    @ViewChild(AccionesEditarComponent, { static: false })
    public accionesEditar: AccionesEditarComponent;





    public listaOpereacionPrecanceladas: any = [];
    public listaOpereacionPrecanceladasAux: any = [];

    constructor(router: Router, appService: AppService) {
        super(router, appService, 'TplaUnificacionPlazos', 'UNIFICACIONPLAZO', false);
        this.componentehijo = this;
    }

    ngOnInit() {
        super.init(this.formFiltros);
    }

    ngAfterViewInit() {
    }

    crearNuevo() {
        super.crearNuevo();
        this.cargarDatosDefault();
        //  this.lregistros.this.listaOpereacionPrecanceladasAux;
    }
    cargarDatos(listaOpereaciones) {
        this.crearNuevo();
        this.listaOpereacionPrecanceladasAux = listaOpereaciones;
        this.cargarDatosDefault();
    }

    cargarDatosDefault() {
        this.lregistros = [];
        this.listaOpereacionPrecanceladasAux.forEach((opereaciones) => {
            this.registro.activo = true;
            this.registro.coperacion = opereaciones.pk;
            this.registro.monto = opereaciones.mdatos.monto;
            this.lregistros.push({
                pk: { csolicitud: null, coperacion: opereaciones.pk },
                monto: opereaciones.mdatos.monto,
                mdatos: {
                    nprecancelacion: opereaciones.mdatos.nprecancelacion,
                    plazo: opereaciones.mdatos.plazo,
                    fcancelacion: super.integerToFormatoFechaISO(opereaciones.mdatos.fcancelacion),
                },
            });
        });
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

        this.crearDtoConsulta();
        //this.addConsultaPorAlias(this.alias, conOperacionunificada);
        /* if (this.mcampos.csolicitud === 0 || this.mcampos.csolicitud === undefined) {
           // this.mostrarMensajeError('SOLICITUD REQUERIDA');
           return;
         }
         this.rqConsulta.mdatos.csolicitud = this.mcampos.csolicitud;
         this.rqConsulta.mdatos.CODIGOCONSULTA = 'UNIFICACIONPLAZO';*/
        super.consultar();
    }

    public consultarAnterior() {
        if (!this.validaFiltrosRequeridos()) {
            return;
        }
        super.consultarAnterior();
    }

    public consultarSiguiente() {
        if (!this.validaFiltrosRequeridos()) {
            return;
        }
        super.consultarSiguiente();
    }

    public crearDtoConsulta(): Consulta {
        this.fijarFiltrosConsulta();
        const mfiltrosespa = {
            "l.pk.csolicitud = ": this.mcampos.csolicitud.toString(),
            "l.aplicado =": true,
            "t.pk = ": "j.pk",
            "k.pk = ": "l.pk.csolicitud",
            "l.pk.coperacion = ": "t.pk",
            "t.copcionprecancelacion =": 1
        };
        const consultaOpereacionIncrementoCapital = super.crearConsulta('TplaOperacion j , TplaSolicitud k,TplaUnificacionPlazos l, TplaOperacionPrecancelacion ', 'Y', 't.pk', null, mfiltrosespa);
        consultaOpereacionIncrementoCapital.addSubquery('TplaOperacion', 'monto', 'monto', 'i.pk = t.pk ');
        consultaOpereacionIncrementoCapital.addSubquery('TplaOperacion', 'plazo', 'plazo', 'i.pk = t.pk ');
        consultaOpereacionIncrementoCapital.addSubquery('TplaOperacion', 'fcancelacion', 'fcancelacion', 'i.pk = t.pk ');
        consultaOpereacionIncrementoCapital.addSubquery('TplaPrecancelacionTasa', 'nombre', 'nprecancelacion', 'i.pk = t.copcionprecancelacion');
        this.addConsulta(consultaOpereacionIncrementoCapital);
        return consultaOpereacionIncrementoCapital;
    }

    public fijarFiltrosConsulta() {
    }

    validaFiltrosConsulta(): boolean {
        //return super.validaFiltrosRequeridos();
        return true;
    }

    /**Se llama automaticamente luego de ejecutar una consulta. */
    public postQuery(resp: any) {
        super.postQueryEntityBean(resp);
        if (resp.cod == "OK") {
            if (resp.UNIFICACIONPLAZO != undefined) {
                this.listaOpereacionPrecanceladasAux = resp.UNIFICACIONPLAZO;
                this.cargarDatosDefault();
            }
        }
    }
    // Fin CONSULTA *********************

    // Inicia MANTENIMIENTO *********************
    grabar(): void {
        this.lmantenimiento = []; // Encerar Mantenimiento
        this.registro = {};
        this.crearDtoMantenimiento();
        // para adicionar otros entity bean super.addMantenimientoPorAlias("alias",mantenimiento);  pude ser de otros componentes
        super.grabar();
    }

    public crearDtoMantenimiento() {
        const mantenimiento = super.getMantenimiento(7);
        console.log(mantenimiento);

        super.addMantenimientoPorAlias(this.alias, mantenimiento);
    }

    public postCommit(resp: any, dtoext = null) {
        super.postCommitEntityBean(resp, dtoext);
    }

    /**Retorno de lov de personas. */
    fijarLovPersonaSelec(reg: any): void {
        if (reg.registro !== undefined) {
            this.registro.cpersona = reg.registro.cpersona;
            this.registro.identificacion = reg.registro.identificacion;
            this.registro.beneficiario = reg.registro.nombre;
        }
    }

    getOperacionSeleccionada() {
        let copereacion = "";
        for (let i = 0; i < this.lregistros.length; i++) {
            if (i != 0) {
                copereacion = copereacion + ",";
            }
            copereacion = copereacion + this.lregistros[i].pk;
            if (i != this.lregistros.length - 1) {
                copereacion = copereacion + ",";
            }
        }
        return copereacion
    }
}
