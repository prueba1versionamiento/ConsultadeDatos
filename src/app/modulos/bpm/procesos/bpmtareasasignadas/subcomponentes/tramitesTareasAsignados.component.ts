import { environment } from 'src/environments/environment';
import { Component, OnInit, AfterViewInit, ViewChild, Input } from '@angular/core';
import { Router, ActivatedRoute } from '@angular/router';
import { NgForm } from '@angular/forms';
import { AppService } from '@cima/libreria/servicios/cima-lib-app.service';
import { BaseComponent } from '@cima/libreria/util/componentes/base.component';
import { SharedModule } from '@cima/util/shared/shared.module';

@Component({
  selector: 'app-tramite-tareas-asignadas',
  templateUrl: 'tramitesTareasAsignados.html',
  standalone: true,
  imports: [SharedModule],
})
export class TramitesTareasAsignadosComponent extends BaseComponent implements OnInit, AfterViewInit {

  @ViewChild('formFiltros', { static: true }) formFiltros: NgForm;

  @Input() mfiltrosForm: any;

  private mfiltrostramite = {};

  public tareasPorUsuario: any;

  public tareasPorGrupo: any;

  private ctransaccionejecutada = null;

  private idtareaseleccionada = null;

  private lestados: any[] = [
    { estado: "D", nombre: "DISPONIBLE" },
    { estado: "P", nombre: "PROCESO" },
    { estado: "F", nombre: "FINALIZADA" },
    { estado: "R", nombre: "RESERVADA" }
  ]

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
    this.mfiltrostramite = {};

    if (!this.estaVacio(this.mfiltros.cinstanciaproceso)) {
      this.mfiltrostramite['idtramite'] = Number(this.mfiltros.cinstanciaproceso);
    }
    if (!this.estaVacio(this.mfiltros.identificacion)) {
      this.mfiltrostramite['identificacion'] = this.mfiltros.identificacion;
    }
    if (this.mfiltros.fmaximaejecucion != null) {
      this.mfiltrostramite['fmaximaejecucion'] = this.fechaToInteger(this.mfiltros.fmaximaejecucion);
    }
    if (!this.estaVacio(this.mfiltros.cmodulo)) {
      this.mfiltrostramite['cmoduloproducto'] = this.mfiltros.cmodulo;
    }
    if (!this.estaVacio(this.mfiltros.cproducto)) {
      this.mfiltrostramite['cproducto'] = this.mfiltros.cproducto;
    }
    if (!this.estaVacio(this.mfiltros.ctipoproducto)) {
      this.mfiltrostramite['ctipoproducto'] = this.mfiltros.ctipoproducto;
    }

    this.rqConsulta.mdatos.CODIGOCONSULTA = 'TAREAS-TRAMITE-USUARIO-GRUPOS';
    this.rqConsulta.mdatos.mfiltrostramite = this.mfiltrostramite;
    super.consultar({ baseurl: environment.ZIMA_TRAMITES_API });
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
    if (this.ctransaccionejecutada === 30) {
      this.enproceso = false;
      this.consultar();
    } else {
      this.tareasPorUsuario.forEach(o => {
        if (o.idtarea === this.idtareaseleccionada) {
          o.estatus = 'P';
        }
      });
    }
  }

  public cargaPaginaTramite(reg: any) {
    const opciones = {};
    opciones['mod'] = reg.modulo;
    opciones['tran'] = reg.transaccion;
    opciones['tit'] = reg.titulo;
    opciones['cre'] = reg.ins;
    opciones['edi'] = reg.upd;
    opciones['eli'] = reg.del;
    opciones['ac'] = false;
    opciones['esbpm'] = false;
    // opciones['path'] = reg.ruta;

    // const queryParams = { bpm: JSON.stringify({ mfiltros: reg.mfiltros, idtarea: reg.idtarea, idflujo: reg.idtramite }), tramite: JSON.stringify(reg) };
    const queryParams = { tramite: JSON.stringify(reg) };
    this.appService.cargarPagina(reg.ruta, queryParams, opciones);
  }


  public iniciarTarea(reg: any) {
    this.ejecutarTarea(31, reg.idtarea, reg.idtramite);
  }

  public tomarTarea(reg: any) {
    this.ejecutarTarea(30, reg.idtarea, reg.idtramite);
  }

  private ejecutarTarea(ctransaccion, idtarea, idtramite) {
    this.ctransaccionejecutada = ctransaccion;
    this.idtareaseleccionada = idtarea;
    this.rqMantenimiento['CODMODULOORIGEN'] = this.mod;
    this.rqMantenimiento['CODTRANSACCIONORIGEN'] = this.tran;
    this.rqMantenimiento['cmodulo'] = 20;
    this.rqMantenimiento['ctransaccion'] = ctransaccion;
    this.rqMantenimiento['idtarea'] = idtarea;
    this.rqMantenimiento['idflujo'] = idtramite;
    super.grabar({ baseurl: environment.ZIMA_TRAMITES_API });
  }

  public mostrarEstado(estado: String): String {
    const [valor] = this.lestados.filter(o => { return o.estado == estado })
    return this.estaVacio(valor) ? "" : valor.nombre;
  }

}