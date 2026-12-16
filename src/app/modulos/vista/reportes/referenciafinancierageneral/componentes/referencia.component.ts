import { Component, OnInit, AfterViewInit, ViewChild } from '@angular/core';
import { Router } from '@angular/router';
import { NgForm } from '@angular/forms';
import { AppService } from '@cima/libreria/servicios/cima-lib-app.service';
import { ImpresionService } from '../../../../../util/servicios/impresion.service';
import { BaseComponent } from '@cima/libreria/util/componentes/base.component';
import { SerSocioComponent } from '../submodulos/sersocio/componentes/_serSocio.component';
import { CuentaActivaComponent } from '../submodulos/cuentaactiva/componentes/_cuentaActiva.component';
import { NoAdeudarComponent } from '../submodulos/noadeudar/componentes/_noAdeudar.component';
import { CuentaBasicaComponent } from '../submodulos/cuentabasica/componentes/_cuentaBasica.component';
import { ReferenciaFinancieraComponent } from '../submodulos/referenciasfinancieras/componentes/_referenciaFinanciera.component';
import { SharedModule } from '@cima/util/shared/shared.module';
import { JasperModule } from '@cima/util/componentes/jasper/jasper.module';

@Component({
    selector: 'app-referencia',
    templateUrl: 'referencia.html',
    standalone: true,
    imports: [SharedModule, JasperModule, SerSocioComponent, CuentaActivaComponent, NoAdeudarComponent, ReferenciaFinancieraComponent, CuentaBasicaComponent],
})
export class ReferenciaComponent extends BaseComponent implements OnInit, AfterViewInit {


    @ViewChild('formFiltros', { static: true }) formFiltros: NgForm;

    @ViewChild(ReferenciaFinancieraComponent, { static: false })
    referenciaFinancieraComponent: ReferenciaFinancieraComponent;

    @ViewChild(SerSocioComponent, { static: false })
    serSocioComponent: SerSocioComponent;

    @ViewChild(CuentaActivaComponent, { static: false })
    cuentaActivaComponent: CuentaActivaComponent;

    @ViewChild(NoAdeudarComponent, { static: false })
    noAdeudarComponent: NoAdeudarComponent;

    @ViewChild(CuentaBasicaComponent, { static: false })
    cuentaBasicaComponent: CuentaBasicaComponent;

    public activeTab: number = 0;
    public ctransaccionReimpresion = 640;
    public ctransaccionImpresion = 1045;
    public ctransaccionCuentaBasica = 1065;

    constructor(router: Router, appService: AppService, public impresionService: ImpresionService) {
        super(router, appService, 'ABSTRACT', 'GENERACIONREPORTE', false, false);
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
        if (this.tran === this.ctransaccionReimpresion || this.tran === this.ctransaccionImpresion || this.tran === this.ctransaccionCuentaBasica) {
            this.editable = false;
            return;
        }
        this.rqConsulta.CODIGOCONSULTA = 'RUBROSTRANSACCION';
        this.crearDtoConsulta();
        super.consultar();
    }

    public crearDtoConsulta() {
    }

    /**Se llama automaticamente luego de ejecutar una consulta. */
    public postQuery(resp: any) {
        super.postQueryEntityBean(resp);
    }
    // Fin CONSULTA *********************

    // Inicia MANTENIMIENTO *********************
    grabar(): void {
        this.limpiarMensajes();
        if (this.tran === this.ctransaccionCuentaBasica) {
            switch (this.activeTab) {
                case 0:
                    this.cuentaBasicaComponent.grabar();
                    break;
                default:
                    break;
            }
        } else {
            switch (this.activeTab) {
                case 0:
                    this.referenciaFinancieraComponent.grabar();
                    break;
                case 1:
                    this.cuentaActivaComponent.grabar();
                    break;
                case 2:
                    this.noAdeudarComponent.grabar();
                    break;
                case 3:
                    this.serSocioComponent.grabar();
                    break;
                default:
                    break;
            }
        }
    }

    public crearDtoMantenimiento() {
    }

    public postCommit(resp: any) {
    }

    validaGrabar() {
        if (!this.validaFiltrosConsulta('DEBE COMPLETAR LOS CAMPOS REQUERIDOS')) {
            return false;
        }
        return super.validaGrabar();
    }

    handleChange(e) {
        this.activeTab = e.index;
    }
}
