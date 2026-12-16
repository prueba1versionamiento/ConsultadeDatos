import { environment } from 'src/environments/environment';
import { Component, OnInit, AfterViewInit, ViewChild, Input } from '@angular/core';
import { Router, ActivatedRoute } from '@angular/router';
import { NgForm } from '@angular/forms';
import { AppService } from '@cima/libreria/servicios/cima-lib-app.service';
import { BaseComponent } from '@cima/libreria/util/componentes/base.component';
import { SharedModule } from '@cima/util/shared/shared.module';

@Component({
  selector: 'app-bpm-tareas-asignadas',
  templateUrl: 'bpmTareasAsignadas.html',
  standalone: true,
  imports: [SharedModule]
})
export class BpmTareasAsignadasComponent extends BaseComponent implements OnInit, AfterViewInit {

  @ViewChild('formFiltros', { static: true }) formFiltros: NgForm;

  @Input() mfiltrosForm: any;

  private mfiltrosbpm = {};

  public tareasPorUsuario: any;

  public tareasPorGrupo: any;

  private ctransaccionejecutada = null;

  private idtareaseleccionada = null;

  constructor(router: Router, appService: AppService, public route: ActivatedRoute) {
    super(router, appService, 'ABSTRACT', 'AGENDA', false, false);
    this.componentehijo = this;
  }

  ngOnInit() {
    super.init(this.formFiltros, this.route);
  }

  ngAfterViewInit() {
  }

  public selectRegistro(registro: any) {
    super.selectRegistro(registro);
  }

  // Inicia CONSULTA *********************
  consultar() {
    this.mfiltros = { ...this.mfiltrosForm };
    this.mfiltrosbpm = {};
    if (!this.estaVacio(this.mfiltros.cinstanciaproceso)) {
      this.mfiltrosbpm['ct.cflujo'] = Number(this.mfiltros.cinstanciaproceso);
    }
    if (!this.estaVacio(this.mfiltros.identificacion)) {
      this.mfiltrosbpm['f.identificacion'] = this.mfiltros.identificacion;
    }
    if (this.mfiltros.fmaximaejecucion != null) {
      this.mfiltrosbpm['ct.fmaximaejecucion'] = this.fechaToString(this.mfiltros.fmaximaejecucion);
    }
    if (!this.estaVacio(this.mfiltros.cbaseconocimiento)) {
      this.mfiltrosbpm['ct.cbaseconocimiento'] = this.mfiltros.cbaseconocimiento;
    }
    if (!this.estaVacio(this.mfiltros.cproceso)) {
      this.mfiltrosbpm['ct.cproceso'] = this.mfiltros.cproceso;
    }
    if (!this.estaVacio(this.mfiltros.cdeftarea)) {
      this.mfiltrosbpm['ct.ctareadefinicion'] = this.mfiltros.cdeftarea;
    }
    if (!this.estaVacio(this.mfiltros.cmodulo)) {
      this.mfiltrosbpm['f.cmoduloproducto'] = this.mfiltros.cmodulo;
    }
    if (!this.estaVacio(this.mfiltros.cproducto)) {
      this.mfiltrosbpm['f.cproducto'] = this.mfiltros.cproducto;
    }
    if (!this.estaVacio(this.mfiltros.ctipoproducto)) {
      this.mfiltrosbpm['f.ctipoproducto'] = this.mfiltros.ctipoproducto;
    }

    this.rqConsulta.mdatos.CODIGOCONSULTA = 'TAREAS-USUARIO-GRUPOS';
    this.rqConsulta.mdatos.mfiltrosbpm = this.mfiltrosbpm;
    super.consultar({ baseurl: environment.ZIMA_PROCESOS_API });
  }

  validaFiltrosConsulta(): boolean {
    return super.validaFiltrosConsulta();
  }

  /**Se llama automaticamente luego de ejecutar una consulta. */
  public postQuery(resp: any) {
    super.postQueryEntityBean(resp);
    if (resp.cod !== 'OK') {
      return;
    }
    this.tareasPorUsuario = resp.TAREASUSUARIO;
    this.tareasPorGrupo = resp.TAREASGRUPO;
  }
  // Fin CONSULTA *********************

  // Inicia MANTENIMIENTO *********************
  grabar(): void {
  }

  public postCommit(resp: any) {
    super.postCommitEntityBean(resp);
    if (resp.cod !== 'OK') {
      return;
    }

    if (this.ctransaccionejecutada === 10) {
      this.enproceso = false;
      this.consultar();
    } else {
      for (const i in this.tareasPorUsuario) {
        if (this.tareasPorUsuario.hasOwnProperty(i)) {
          const idtarea = this.tareasPorUsuario[i].idtarea;
          if (idtarea === this.idtareaseleccionada) {
            this.tareasPorUsuario[i]['estatus'] = 'En proceso';
          }
        }
      }
    }
  }

  public cargaPaginaBpm(reg: any) {
    const opciones = {};
    opciones['mod'] = reg.modulo;
    opciones['tran'] = reg.transaccion;
    opciones['tit'] = reg.titulo;
    opciones['cre'] = reg.ins;
    opciones['edi'] = reg.upd;
    opciones['eli'] = reg.del;
    opciones['ac'] = true;
    opciones['esbpm'] = true;
    // opciones['path'] = reg.ruta;

    const queryParams = { bpm: JSON.stringify({ mfiltros: reg.mfiltros, idtarea: reg.idtarea, idflujo: reg.idflujo }) };
    this.appService.cargarPagina(reg.ruta, queryParams, opciones);
  }


  public iniciarTarea(reg: any) {
    this.ejecutarTarea(11, reg.idtarea, reg.idflujo);
  }

  public tomarTarea(reg: any) {
    this.ejecutarTarea(10, reg.idtarea, reg.idflujo);
  }

  private ejecutarTarea(ctransaccion, idtarea, idflujo) {
    this.ctransaccionejecutada = ctransaccion;
    this.idtareaseleccionada = idtarea;
    this.rqMantenimiento['CODMODULOORIGEN'] = this.mod;
    this.rqMantenimiento['CODTRANSACCIONORIGEN'] = this.tran;
    this.rqMantenimiento['cmodulo'] = 20;
    this.rqMantenimiento['ctransaccion'] = ctransaccion;
    this.rqMantenimiento['idtarea'] = idtarea;
    this.rqMantenimiento['idflujo'] = idflujo;
    super.grabar({ baseurl: environment.ZIMA_PROCESOS_API });
  }

}
