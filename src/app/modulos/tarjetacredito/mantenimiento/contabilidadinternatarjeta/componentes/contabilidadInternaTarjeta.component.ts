import { Component, OnInit, AfterViewInit, ViewChild } from '@angular/core';
import { Router } from '@angular/router';
import { NgForm } from '@angular/forms';
import { AppService } from '@cima/libreria/servicios/cima-lib-app.service';
import { BaseComponent } from '@cima/libreria/util/componentes/base.component';
import { SelectItem } from 'primeng/api';
import { SharedModule } from '@cima/util/shared/shared.module';

@Component({
    selector: 'app-contabilidad-interna',
    templateUrl: 'contabilidadInternaTarjeta.html',
    standalone: true,
    imports: [SharedModule]
})
export class ContabilidadInternaTarjetaComponent extends BaseComponent implements OnInit, AfterViewInit {

    @ViewChild('formFiltros', { static: true }) formFiltros: NgForm;

    public todos = false;

    public lEstadoContabilidad: SelectItem[] = [{ label: '...', value: null }];

    public listacontabilidad = [];
    public listaArchivoNoContabilidad = [];
    public listaContabilidadDiariaDetalle = [];
    public registroSeleccionado: any = {};

    selectedArchivoNoContabilidad = [];
    boolean = [{ state: false }];


    constructor(router: Router, appService: AppService) {
        super(router, appService, 'ABSTRACT', 'CUENTACONTABLE', false, false);
        this.componentehijo = this;
    }

    ngOnInit() {
        super.init(this.formFiltros);
        this.consultar();
        // this.listaArchivoNoContabilidad = [
        //     {
        //         "registros_autorizados": null,
        //         "registros_rechazados": null,
        //         "fechacontable": "2022-03-03",
        //         "usuariocreacion": "batch",
        //         "ctipoarchivo": 2,
        //         "id": 150286,
        //         "usuarioactualizacion": null,
        //         "fecha_creacion": "2022-10-31T17:25:02.637+00:00",
        //         "registros_cargados": 1,
        //         "nombre_archivo": "movimientos_524_20220303_0730.txt",
        //         "observacion": "",
        //         "fechaactualizacion": null
        //     },
        //     {
        //         "registros_autorizados": 1,
        //         "registros_rechazados": 0,
        //         "fechacontable": null,
        //         "usuariocreacion": null,
        //         "ctipoarchivo": 2,
        //         "id": 150287,
        //         "usuarioactualizacion": null,
        //         "fecha_creacion": "2022-10-11T16:58:21.213+00:00",
        //         "registros_cargados": 1,
        //         "nombre_archivo": "524-SSSR-202210072000.txt",
        //         "observacion": null,
        //         "fechaactualizacion": null
        //     },
        //     {
        //         "registros_autorizados": 1,
        //         "registros_rechazados": 0,
        //         "fechacontable": null,
        //         "usuariocreacion": null,
        //         "ctipoarchivo": 2,
        //         "id": 150288,
        //         "usuarioactualizacion": null,
        //         "fecha_creacion": "2022-10-11T16:58:21.213+00:00",
        //         "registros_cargados": 1,
        //         "nombre_archivo": "524-SSSR-202210072000.txt",
        //         "observacion": null,
        //         "fechaactualizacion": null
        //     },
        //     {
        //         "registros_autorizados": null,
        //         "registros_rechazados": null,
        //         "fechacontable": "2022-10-26",
        //         "usuariocreacion": "batch",
        //         "ctipoarchivo": 2,
        //         "id": 150289,
        //         "usuarioactualizacion": null,
        //         "fecha_creacion": "2022-10-31T17:29:47.100+00:00",
        //         "registros_cargados": 7,
        //         "nombre_archivo": "movimientos_524_20221026_0965.txt",
        //         "observacion": "",
        //         "fechaactualizacion": null
        //     },
        //     {
        //         "registros_autorizados": null,
        //         "registros_rechazados": null,
        //         "fechacontable": "2022-10-27",
        //         "usuariocreacion": "batch",
        //         "ctipoarchivo": 2,
        //         "id": 150290,
        //         "usuarioactualizacion": null,
        //         "fecha_creacion": "2022-10-31T18:35:38.057+00:00",
        //         "registros_cargados": 7,
        //         "nombre_archivo": "movimientos_524_20221027_0778.txt",
        //         "observacion": "",
        //         "fechaactualizacion": null
        //     }
        // ]
    }

    ngAfterViewInit() {
    }

    crearNuevo() {
        super.crearNuevo();
        this.registro.eajuste = false;
        this.registro.ecobran = false;
        this.registro.esegdes = false;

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
    }

    consultar() {
        this.crearDtoConsulta();
        super.consultar();
    }

    public crearDtoConsulta() {

        let sql = "select * from CARGAR_MOVIMIENTO cm ";
        sql = sql + " where cm.id not in (select m.IDCARGAMOVIMIENTO  from MOVIMIENTOCONTABLEDIARIO m )";
        sql = sql + "and ctipoarchivo = 2";
        this.rqConsulta.CODIGOCONSULTA = 'CONSULTACFDBATCH';
        this.rqConsulta.consulta = {
            ARCHIVONOCONTABILIZADO: {
                'lista': true,
                'nativa': true,
                'query': sql
            }
        };

    }

    public fijarFiltrosConsulta() {

    }

    /**Se llama automaticamente luego de ejecutar una consulta. */
    public postQuery(resp: any) {

        super.postQueryEntityBean(resp);
        if (resp.cod === 'OK') {


            if (typeof (resp.ARCHIVONOCONTABILIZADO) != "undefined")
                this.listaArchivoNoContabilidad = resp.ARCHIVONOCONTABILIZADO;
        }

    }

    consultarProceso() {

        this.consultar();
    }
    // Fin CONSULTA *********************

    // Inicia MANTENIMIENTO *********************
    grabar(): void {
        this.crearDtoMantenimiento();
        super.grabar();

    }

    public crearDtoMantenimiento() {
        const mantenimiento = super.getMantenimiento(1);
        super.addMantenimientoPorAlias(this.alias, mantenimiento);
    }

    public postCommit(resp: any) {
        super.postCommitEntityBean(resp);
        this.consultar();
    }

    seleccionarTodos() {
        for (const i in this.lregistros) {
            if (this.lregistros.hasOwnProperty(i)) {
                this.lregistros[i].recibeplastico = this.todos;
            }
        }
    }


    onChangeSelected($event: any) {

        this.selectedArchivoNoContabilidad = $event.checked;


    }


    contabilizarInterna() {
        const listaArchivosNoContabilizado = this.selectedArchivoNoContabilidad.map(noContabilizado => { return { idcargamovimiento: noContabilizado.id } })


        if (listaArchivosNoContabilizado.length > 1) {
            let parametros = {
                proceso: 2,
                subproceso: 2,
                listaArchivosNoContabilizado,
                ejecucionPorArchivo: false
            }

            this.rqMantenimiento.parametrosCfdBatch = parametros;
            super.grabar();


        } else {
            let parametros = {
                proceso: 2,
                subproceso: 2,
                listaArchivosNoContabilizado,
                ejecucionPorArchivo: true
            }

            this.rqMantenimiento.parametrosCfdBatch = parametros;
            super.grabar();


        }
        this.selectedArchivoNoContabilidad = [];
    }

}
