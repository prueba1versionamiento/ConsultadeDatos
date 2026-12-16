import { GeneracionArchivoComponent } from './../../generacionarchivo/componentes/generacionarchivo.component';
import { Component, OnInit, AfterViewInit, ViewChild } from '@angular/core';
import { Router } from '@angular/router';
import { NgForm } from '@angular/forms';
import { BaseComponent } from '@cima/libreria/util/componentes/base.component';
import { SelectItem } from 'primeng/api';
import { LovTarifarioComponent } from '@cima/modulos/tarjetacredito/lov/lovtarifario/componentes/lov.tarifario.component';
import { Itarifario } from '../../../interfaces/tarifario.interface';
import { Igeneracionarchivo } from '../../../interfaces/generacionarchivo.interface';
import { AppService } from '@cima/libreria/servicios/cima-lib-app.service';


@Component({
    selector: 'app-parametrizacion-servicio',
    templateUrl: 'parametrizacionservicio.html',
    standalone: false
})
export class ParametrizacionServicioComponent extends BaseComponent implements OnInit, AfterViewInit {

    @ViewChild('formFiltros', { static: true }) formFiltros: NgForm;

    @ViewChild(LovTarifarioComponent, { static: false })
    private lovTarifario: LovTarifarioComponent;

    lgeneracion: SelectItem[] = [];

    lnombre: any[] = [];

    lnombreAux: any;

    public todos = false;

    habilitar: boolean = false;

    habilitaband = true;

    cgeneracionAux: number = null;

    habilitacosto = true;

    ctarifarioAux = 0;

    tieneplazoAux = false;

    generacionwsAux = false;
    generacionarchAux = false;

    muestranombretarifariodet = '';

    constructor(router: Router, appService: AppService) {
        super(router, appService, 'TtcParametrizacionServicio', 'TTCPARAMETRIZACIONSERVICIO', false, true);
        this.componentehijo = this;
    }

    ngOnInit() {
        super.init(this.formFiltros);
        this.consultar();
    }

    ngAfterViewInit() {
    }

    crearNuevo() {
        super.crearNuevo();
        this.registro.pk = null;
        this.habilitar = false;
        this.habilitaband = true;
        this.habilitacosto = true;
        this.generacionwsAux = false;
        this.generacionarchAux = false;
        this.tieneplazoAux = false;
        this.registro.esgeneracionwebservice = this.generacionwsAux;
        this.registro.tieneplazo = this.tieneplazoAux;
        this.registro.esgeneracionarchivo = this.generacionarchAux;
        this.muestranombretarifariodet = '';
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

    public selectRegistro(registro: any) {
        super.selectRegistro(registro);
        this.generacionwsAux = this.registro.esgeneracionwebservice;
        this.generacionarchAux = this.registro.esgeneracionarchivo;
        this.tieneplazoAux = this.registro.tieneplazo;
        if (this.generacionwsAux || this.generacionarchAux) {
            this.habilitaband = false;
        }
        else {
            this.habilitaband = true;
        }
        this.habilitar = true;
        this.lnombreAux = this.lnombre.find(p => p.ctarifario === registro.ctarifario);
        if (this.lnombreAux !== undefined) {
            this.muestranombretarifariodet = this.lnombreAux.muestranombretarifario;
        }
        else {
            this.muestranombretarifariodet = '';
        }
    }

    consultar() {
        this.crearDtoConsulta();
        super.consultar();
    }

    public crearDtoConsulta() {
        const ob1 = this.crearDtoConsultaAlt();
        const ob2 = this.creaConsultaArchivo();
        const ob3 = this.crearConsultaNombre();
        this.rqConsulta.consulta = {
            TTCPARAMETRIZACIONSERVICIO: ob1,
            TTCGENERACIONARCHIVO: ob2,
            TTCTARIFARIO: ob3
        };
        this.rqConsulta.CODIGOCONSULTA = "CONSULTACFDBATCH";
    }
    public retornaQuery() {
        return
    }

    public crearConsultaNombre() {
        return {
            lista: true,
            nativa: true,
            query: `select t3.CTARIFARIO as ctarifario, t.NOMBRE as muestranombretarifario from TCRCATALOGODETALLE t right join TTCTARIFARIO t2 on t2.CCATALOGODETALLESERVICIO = t.CCATALOGODETALLE right join TTCPARAMETRIZACIONSERVICIO t3 on t2.CTARIFARIO = t3.CTARIFARIO where t.ESTADO = 1`
        };
    }



    public crearDtoConsultaAlt() {
        return {
            lista: true,
            query: 'Select t from TtcParametrizacionServicio t where t.estado = 1'
        };
    }

    public fijarFiltrosConsulta() {
    }

    /**Se llama automaticamente luego de ejecutar una consulta. */
    public postQuery(resp: any) {
        this.lregistros = [];
        this.lgeneracion = [{ label: 'Seleccione', value: null }];
        super.postQueryEntityBean(resp);
        if (resp.cod === 'OK') {
            this.lregistros = resp.TTCPARAMETRIZACIONSERVICIO;
            if ('TTCGENERACIONARCHIVO' in resp) {
                let refact: Igeneracionarchivo[] = resp.TTCGENERACIONARCHIVO;
                let reg = refact.map(v => {
                    return {
                        label: v.nombreextension,
                        value: v.pk
                    };
                })
                this.lgeneracion = this.lgeneracion.concat(reg);
            }
            if ('TTCTARIFARIO' in resp) {
                this.lnombre = resp.TTCTARIFARIO;
            }
        }
    }
    // Fin CONSULTA *********************

    // Inicia MANTENIMIENTO *********************
    grabar(): void {
        this.lmantenimiento = [];
        this.crearDtoMantenimiento();
        let listamantenimineto = [];
        if (this.lmantenimiento.length > 0) {
            this.lmantenimiento.forEach((dtoMantenimiento) => {
                let objMantenimiento = {};
                objMantenimiento["bean"] = dtoMantenimiento.mantenimiento.bean;
                objMantenimiento["linsertar"] =
                    dtoMantenimiento.mantenimiento.ins;
                objMantenimiento["lmodificar"] =
                    dtoMantenimiento.mantenimiento.upd;
                objMantenimiento["leliminar"] =
                    dtoMantenimiento.mantenimiento.del;
                if (
                    dtoMantenimiento.mantenimiento.ins.length > 0 ||
                    dtoMantenimiento.mantenimiento.upd.length > 0 ||
                    dtoMantenimiento.mantenimiento.del.length > 0
                )
                    listamantenimineto.push(objMantenimiento);
            });

            this.lmantenimiento = [];
        }
        if (listamantenimineto.length > 0) {
            this.rqMantenimiento.mantenimiento = listamantenimineto;
            super.grabar();
        } else {
            this.mostrarMensajeError("NO EXISTE MANTENIMIENTO A REALIZAR");
        }
    }

    public crearDtoMantenimiento() {
        const mantenimiento = super.getMantenimiento(1);
        super.addMantenimientoPorAlias(this.alias, mantenimiento);
    }

    public postCommit(resp: any) {
        super.postCommitEntityBean(resp);
        if (resp.cod === "OK") {
            this.consultar();
        }
    }

    seleccionarTodos() {
        /**for (const i in this.lregistros) {
            if (this.lregistros.hasOwnProperty(i)) {
                this.lregistros[i].recibeplastico = this.todos;
            }
        }**/
    }

    //Crea la consulta a la generacion de archivo, y se activa al momento de switchear Generacion de Archivo
    creaConsultaArchivo() {
        return {
            lista: true,
            query: 'select t from TtcGeneracionArchivo t where t.estado = 1'
        };
    }

    //cambia estado
    cambioArchivo(event: any): void {
        this.generacionarchAux = event.checked;
        this.habilitaband = !event.checked;

        if (this.generacionarchAux) {
            this.generacionwsAux = false;
            this.habilitaband = this.generacionwsAux;
        }

    }

    selectParamPadre(data: Itarifario) {
        //tomar el costo del campo cargo del tarifario
        this.registro.ctarifario = data.CTARIFARIO;
        this.muestranombretarifariodet = data.nombreccatalogodetalle;
        this.registro.costo = data.CARGO;
        if (this.registro.costo === 0 || this.registro.costo === null) {
            this.habilitacosto = false;
        }
        else {
            this.habilitacosto = true;
        }
    }

    cambioWebService(event: any): void {
        this.generacionwsAux = event.checked;
        this.habilitaband = !event.checked;

        this.registro.esgeneracionwebservice = this.generacionwsAux;
        if (this.registro.esgeneracionwebservice) {
            this.generacionarchAux = false;
        }
    }

    mostrarLovTarifario(): void {
        this.lovTarifario.showDialog();
    }

    refrescarCamposTarifario(): void {
        this.muestranombretarifariodet = null;
        this.registro.costo = null;
    }

    cambiarPlazo(event: any): void {
        this.tieneplazoAux = event.checked;
    }

}
