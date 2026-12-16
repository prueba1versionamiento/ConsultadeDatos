import { Component, OnInit, AfterViewInit, ViewChild } from '@angular/core';
import { Router } from '@angular/router';
import { NgForm } from '@angular/forms';
import { AppService } from '@cima/libreria/servicios/cima-lib-app.service';
import { BaseComponent } from '@cima/libreria/util/componentes/base.component';
import { environment } from 'src/environments/environment';
import { SharedModule } from '@cima/util/shared/shared.module';
import { DataViewModule } from 'primeng/dataview';

@Component({
  selector: 'app-justificacion-cfn',
  templateUrl: 'justificacionCfn.html',
  standalone: true,
  imports: [SharedModule, DataViewModule],
})
export class JustificacionCfnComponent extends BaseComponent implements OnInit, AfterViewInit {

  @ViewChild('formFiltros', { static: true }) formFiltros: NgForm;

  public fini;

  public ffin;

  public todos = false;

  public registroCFN: any = {};

  public lobservacionescfn = [];

  public mostrarDialogoObs = false;

  constructor(router: Router, appService: AppService) {
    super(router, appService, 'ABSTRACT', 'JUSTCFN', false, false);
    this.componentehijo = this;
  }

  ngOnInit() {
    super.init(this.formFiltros);
    this.mcampos.enviados = false;
  }

  ngAfterViewInit() {
    this.fini = this.fechaactual;
    this.ffin = this.fechaactual;
  }

  crearNuevo() {
    //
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
    this.mostrarDialogoGenerico = false;
    this.consultaCFN();
  }

  consultar() {
    if (this.estaVacio(this.fini) || this.estaVacio(this.ffin)) {
      this.mostrarMensajeError('FECHA DE INICIO Y/O FINALIZACIÓN REQUERIDAS');
      return;
    }
    this.rqConsulta.finicio = super.fechaToInteger(this.fini);
    this.rqConsulta.ffin = super.fechaToInteger(this.ffin);
    this.rqConsulta.enviados = this.mcampos.enviados;
    this.rqConsulta.mdatos.CODIGOCONSULTA = 'JUSTIFICACIONCFN';
    super.consultar();
  }

  validaFiltrosConsulta(): boolean {
    return super.validaFiltrosConsulta();
  }

  public postQuery(resp: any) {
    if (resp.cod !== 'OK') {
      return;
    }
    this.lregistros = resp.LOPERJUSTIFICACION;
  }

  grabar(): void {
    this.lmantenimiento = []; // Encerar Mantenimiento
    // this.crearDtoMantenimiento();
    const ljustificar = this.obtenerOperacionesJustificar();
    if (ljustificar.length <= 0) {
      this.mostrarMensajeError('OPERACIONES REGISTRAR JUSTIFICACION EN LA CFN NO SELECCIONADAS');
      return;
    }
    this.rqMantenimiento.LJUSTIFICAR = ljustificar;
    super.grabar();
  }

  obtenerOperacionesJustificar() {
    const ljustificar = [];
    for (const i in this.lregistros) {
      if (this.lregistros.hasOwnProperty(i)) {
        const item = this.lregistros[i];
        if (item.justificar) {
          ljustificar.push(item.cop);
        }
      }
    }
    return ljustificar;
  }

  public crearDtoMantenimiento() {
    const mantenimiento = super.getMantenimiento(1);
    super.addMantenimientoPorAlias(this.alias, mantenimiento);
  }

  public postCommit(resp: any) {
    super.postCommitEntityBean(resp);
    if (resp.cod === 'OK') {
      this.enproceso = false;
      this.consultar();
    }
  }

  seleccionarTodos() {
    for (const i in this.lregistros) {
      if (this.lregistros.hasOwnProperty(i)) {
        if (this.lregistros[i].cres != '0000') {
          this.lregistros[i].justificar = this.todos;
        }
      }
    }
  }

  consultaCFN() {
    const rqConsulta: any = new Object();
    rqConsulta.CODIGOCONSULTA = 'CONSOPERACIONCFN';
    rqConsulta.coperacion = this.registro.cop;
    // rqConsulta.cmodulo = this.mod;
    // rqConsulta.ctransaccion = this.tran;

    this.appService.dtoServicios.ejecutarConsultaRest(rqConsulta, { tabindex: this.tabindex, baseurl: environment.ZIMA_CORE_API })
      .subscribe(
        resp => {
          this.appService.dtoServicios.llenarMensaje(this.tabid, resp, { muestraexito: false }); // solo presenta errores.
          if (resp.cod !== 'OK') {
            return;
          }
          this.mostrarDialogoGenerico = true;
          this.registroCFN = resp.mrespuestaCFN;
        },
        error => {
          this.appService.dtoServicios.manejoError(this.tabid, error);
        });
  }

  public mostrarObjervaciones(reg) {
    this.mostrarDialogoObs = true;
    this.lobservacionescfn = [];
    if (!this.estaVacio(reg.obs)) {
      this.lobservacionescfn = this.obtenerListaFromObjeto(JSON.parse(reg.obs));
    }
  }

  public cerrarDialogoObs() {
    this.mostrarDialogoObs = false;
  }
}
