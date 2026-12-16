import { environment } from 'src/environments/environment';
import { Component, OnInit, AfterViewInit, ViewChild, Input } from '@angular/core';
import { Router, ActivatedRoute } from '@angular/router';
import { NgForm } from '@angular/forms';
import { AppService } from '@cima/libreria/servicios/cima-lib-app.service';
import { BaseComponent } from '@cima/libreria/util/componentes/base.component';
import { SharedModule } from '@cima/util/shared/shared.module';

@Component({
  selector: 'app-tramite-tareas-consulta',
  templateUrl: 'tramitesTareasAsignados.html',
  standalone: true,
  imports: [SharedModule]
})
export class TramitesTareasAsignadosComponent extends BaseComponent implements OnInit, AfterViewInit {

  @ViewChild('formFiltros', { static: true }) formFiltros: NgForm;

  @Input() mfiltrosForm: any;

  private mfiltrostramite = {};

  public tareasPorUsuario: any;

  public tareasPorGrupo: any;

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

    this.rqConsulta.mdatos.cusuariotareas = this.mfiltros.cusuario;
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

  public mostrarEstado(estado: String): String {
    const [valor] = this.lestados.filter(o => { return o.estado == estado })
    return this.estaVacio(valor) ? "" : valor.nombre;
  }

}