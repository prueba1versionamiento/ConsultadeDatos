import { SharedModule } from '@cima/util/shared/shared.module';
import { ImpresionService } from '../../servicios/impresion.service';
import { Component, OnInit } from '@angular/core';
import { DesktopAgentService } from '@cima/util/servicios/permisoslocales/desktop-agent.service';


@Component({
  selector: 'app-impresion',
  templateUrl: './impresion.component.html',
  styleUrls: ['./impresion.component.css'],
  standalone: true,
  imports: [SharedModule]
})
export class ImpresionComponent implements OnInit {
  servidorconectado = false;
  ultimomsgservidor: any;
  display = false;

  constructor(
    private impresionService: ImpresionService,
    private readonly desktopAgentService: DesktopAgentService
  ) { }

  ngOnInit() {
    this.impresionService.obtenerObservable().subscribe(ultimomsg => { this.ultimomsgservidor = ultimomsg; this.servidorconectado = this.impresionService.servidorconectado; });
  }

  conectarServidorImpresion(): void {

    this.desktopAgentService.solicitarConexionManual(
      'Servicio de impresión de Zima',
      () => {
        console.log('Solicitud de conexion a servidor para imprimir');
        this.impresionService.conectarServidorImpresion();

      }
    );
  }

  mostrarDialogo() {
    this.display = true;
  }

  getBotonClases(): string {
    return 'p-button-rounded impresora ' + (this.servidorconectado ? 'p-button-success bg-green-600' : 'p-button-danger');
  }
}
