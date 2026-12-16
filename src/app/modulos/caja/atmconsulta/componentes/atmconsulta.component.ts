import { Component, OnInit, AfterViewInit, ViewChild } from '@angular/core';
import { Router } from '@angular/router';
import { NgForm } from '@angular/forms';
import { AppService } from '@cima/libreria/servicios/cima-lib-app.service';
import { Consulta } from '@cima/libreria/servicios/cima-lib-dto.component';
import { BaseComponent } from '@cima/libreria/util/componentes/base.component';
import { JasperComponent } from '@cima/util/componentes/jasper/componentes/jasper.component';
import { SelectItem } from 'primeng/api';
import { ImpresionService } from '@cima/util/servicios/impresion.service';
import { SharedModule } from '@cima/util/shared/shared.module';
import { JasperModule } from '@cima/util/componentes/jasper/jasper.module';
@Component({
    selector: 'app-atmconsulta',
    templateUrl: 'atmconsulta.html',
    standalone: true,
    imports: [SharedModule, JasperModule],
})
export class AtmConsultaComponent extends BaseComponent implements OnInit, AfterViewInit {

    public ltipoEstatus: SelectItem[] = [{ label: '...', value: null }, { label: 'TODOS', value: "T" },
    { label: 'VIGENTE', value: "VIG" }, { label: 'CANCELADA', value: "CAN" }
    ];


    @ViewChild('formFiltros', { static: true }) formFiltros: NgForm;



    @ViewChild(JasperComponent, { static: false })
    public jasper: JasperComponent;




    consultaRubros = true;

    public total = 0;
    public mostrarbtnimpresion = false;
    public validartodos = false;
    public editavista = false;
    public editaplazo = false;
    public editacartera = false;
    public codigoReporte = '5/certificbancarioanx8.jasper';
    public codigocertificado: any = {};
    public ctransaccionReimpresion = 640;
    public ctransaccionImpresion = 1045;
    public generadoReporte = false;
    certificadoSeleccionado: any = null;
    public listaDispositivos: SelectItem[] = [{ label: '...', value: null }];

    textoimpresion: string;

    constructor(router: Router, appService: AppService, public impresionService: ImpresionService) {
        super(router, appService, 'DtoRubro', 'RUBROS', false, false);
        this.componentehijo = this;
    }

    ngOnInit() {
        this.componentehijo = this;
        super.init(this.formFiltros);
        this.consultar();
    }

    ngAfterViewInit() {
    }

    actualizar() {
        super.actualizar();
    }

    // Inicia CONSULTA *********************
    consultar() {

        this.crearDtoConsulta();
        super.consultar();
    }

    public crearDtoConsulta(): Consulta {




        const consultaParamMontoMaximo = super.crearConsulta('TsegDispositivo', 'Y', 't.pk', null, null);
        consultaParamMontoMaximo.addSubquery('TsegUsuarioDetalle', 'sobrenombre', 'sobrenombre', 'i.pk.cusuario=t.cusuario');
        this.addConsultaPorAlias('DISPOSITIVOS', consultaParamMontoMaximo);
        consultaParamMontoMaximo.cantidad = 50;
        return consultaParamMontoMaximo;
    }

    /**Se llama automaticamente luego de ejecutar una consulta. */
    public postQuery(resp: any) {
        super.postQueryEntityBean(resp);
        if (resp.cod == "OK") {
            if (resp.DISPOSITIVOS != undefined)
                this.obtenerDispositivo(resp.DISPOSITIVOS);

        }
    }

    obtenerDispositivo(lista) {
        this.listaDispositivos = [{ label: 'TODOS', value: "0" }];
        lista.forEach(dispositivo => {
            this.listaDispositivos.push({ label: dispositivo.mdatos.sobrenombre, value: dispositivo.pk.cdispositivo });
        });
    }
    // Fin CONSULTA *********************

    // Inicia MANTENIMIENTO *********************
    grabar(): void {

        super.grabar({ multiplecommit: false });
    }

    public crearDtoMantenimiento() {
        const mantenimiento = super.getMantenimiento(1, true);
        super.addMantenimientoPorAlias(this.alias, mantenimiento);
    }

    public postCommit(resp: any) {
        super.postCommitEntityBean(resp);

    }

    validaGrabar() {

        return super.validaGrabar();
    }


    descargarReporte(): void {
        this.jasper.nombreReporteJasper = '4/transacciones_externas_atm.jasper';
        this.jasper.nombreArchivo = 'CONSULTA EXTERNAAS ATM';
        if (this.mfiltros.finicio == undefined || this.mfiltros.finicio == "") {
            this.mostrarMensajeError("Seleccione una fecha de Inicio")
            return;
        }

        if (this.mfiltros.ffin == undefined || this.mfiltros.ffin == "") {
            this.mostrarMensajeError("Seleccione una fecha de Fin")
            return;
        }

        this.jasper.parametros.finicio = this.fechaToInteger(this.mfiltros.finicio);
        this.jasper.parametros.ffin = this.fechaToInteger(this.mfiltros.ffin);
        this.jasper.parametros.cdispositivo = this.mfiltros.cdispositivo;

        this.jasper.generaReporteCore();

    }

}
